<?php

namespace App\Filament\Resources\Options;

use App\Enums\AdminNavigation;
use App\Enums\OptionType;
use App\Filament\Resources\Options\Pages\CreateOption;
use App\Filament\Resources\Options\Pages\EditOption;
use App\Filament\Resources\Options\Pages\ListOptions;
use App\Models\Option;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\ColorPicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\ColorColumn;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Validation\Rules\Unique;
use UnitEnum;

class OptionResource extends Resource
{
    protected static ?string $model = Option::class;

    protected static string|BackedEnum|null $navigationIcon = null;

    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::SHOP_MANAGEMENT->value;

    protected static ?string $navigationParentItem = 'Products';

    protected static ?int $navigationSort = 1;

    protected static ?string $navigationLabel = 'Options (Colors & Sizes)';

    public static function getNavigationIcon(): string|BackedEnum|null
    {
        return AdminNavigation::iconFor('options');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Option Details')
                    ->description('Unified colors, sizes, and other product variant attributes.')
                    ->components([
                        Select::make('type')
                            ->options(OptionType::options())
                            ->required()
                            ->live(),


                        TextInput::make('name')
                            ->required()
                            ->maxLength(255)
                            ->unique(
                                ignoreRecord: true, // Prevents false errors when editing an existing record
                                modifyRuleUsing: function (Unique $rule, Get $get) {
                                    return $rule->where('type', $get('type'));
                                }
                            )
                            ->validationMessages([
                                'unique' => 'This option name already exists for the selected type.',
                            ]),

                        ColorPicker::make('hex_code')
                            ->label('Hex Color')
                            ->visible(fn ($get) => ($get('type') instanceof OptionType ? $get('type')->value : $get('type')) === OptionType::COLOR->value)
                            ->nullable(),

                        TextInput::make('sort_order')
                            ->numeric()
                            ->default(0),

                        Toggle::make('is_active')
                            ->label('Active')
                            ->default(true),
                    ])
                    ->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order')
            ->columns([
                TextColumn::make('type')
                    ->badge()
                    ->color(fn ($state) => ($state instanceof OptionType ? $state : OptionType::tryFrom((string) $state))?->color() ?? 'gray')
                    ->sortable(),

                TextColumn::make('name')
                    ->searchable()
                    ->sortable()
                    ->weight('bold'),

                ColorColumn::make('hex_code')
                    ->label('Swatch')
                    ->placeholder('—'),

                TextColumn::make('sort_order')
                    ->sortable(),

                IconColumn::make('is_active')
                    ->label('Active')
                    ->boolean()
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('type')
                    ->options(OptionType::class),

                TernaryFilter::make('is_active')
                    ->label('Active Status'),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListOptions::route('/'),
            'create' => CreateOption::route('/create'),
            'edit' => EditOption::route('/{record}/edit'),
        ];
    }
}
