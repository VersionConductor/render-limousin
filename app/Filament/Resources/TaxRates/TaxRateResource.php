<?php

namespace App\Filament\Resources\TaxRates;

use App\Enums\AdminNavigation;
use App\Filament\Resources\TaxRates\Pages\CreateTaxRate;
use App\Filament\Resources\TaxRates\Pages\EditTaxRate;
use App\Filament\Resources\TaxRates\Pages\ListTaxRates;
use App\Models\TaxRate;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use UnitEnum;

class TaxRateResource extends Resource
{
    protected static ?string $model = TaxRate::class;

    protected static string|BackedEnum|null $navigationIcon = null;

    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::ORDER_MANAGEMENT->value;

    protected static ?int $navigationSort = 4;

    protected static bool $shouldRegisterNavigation = false;

    public static function getNavigationIcon(): string|BackedEnum|null
    {
        return AdminNavigation::iconFor('tax_rates');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Tax Rate Configuration')
                    ->components([
                        TextInput::make('name')
                            ->required()
                            ->maxLength(255),

                        TextInput::make('code')
                            ->required()
                            ->unique(TaxRate::class, 'code', ignoreRecord: true)
                            ->maxLength(255),

                        TextInput::make('rate')
                            ->label('Rate (%)')
                            ->helperText('Example: 15.0000 for 15% VAT.')
                            ->numeric()
                            ->default(0)
                            ->required(),

                        TextInput::make('country_code')
                            ->label('Country Code (ISO-2)')
                            ->maxLength(2)
                            ->placeholder('BD'),

                        TextInput::make('state_province')
                            ->label('State / Province')
                            ->maxLength(255),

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
            ->columns([
                TextColumn::make('name')
                    ->searchable()
                    ->sortable()
                    ->weight('bold'),

                TextColumn::make('code')
                    ->badge()
                    ->searchable()
                    ->sortable(),

                TextColumn::make('rate')
                    ->label('Rate (%)')
                    ->suffix('%')
                    ->sortable(),

                TextColumn::make('country_code')
                    ->label('Country')
                    ->badge()
                    ->placeholder('Global')
                    ->sortable(),

                TextColumn::make('state_province')
                    ->label('State / Province')
                    ->placeholder('All'),

                IconColumn::make('is_active')
                    ->label('Active')
                    ->boolean()
                    ->sortable(),
            ])
            ->filters([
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
            'index' => ListTaxRates::route('/'),
            'create' => CreateTaxRate::route('/create'),
            'edit' => EditTaxRate::route('/{record}/edit'),
        ];
    }
}
