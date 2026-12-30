<?php

namespace App\Filament\Resources\Products\RelationManagers;

use App\Enums\OptionType;
use App\Models\Option;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class ProductVariantsRelationManager extends RelationManager
{
    protected static string $relationship = 'variants';

    protected static ?string $title = 'Variants & Inventory';

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('sku')
                    ->label('SKU')
                    ->maxLength(255)
                    ->helperText('Auto-generated if left blank.'),

                TextInput::make('name')
                    ->label('Variant Label')
                    ->maxLength(255)
                    ->placeholder('e.g. Black / Medium'),

                Select::make('color_id')
                    ->label('Color')
                    ->options(fn () => Option::where('type', OptionType::COLOR->value)
                        ->orderBy('sort_order')
                        ->pluck('name', 'id')
                    )
                    ->searchable()
                    ->nullable(),

                Select::make('size_id')
                    ->label('Size')
                    ->options(fn () => Option::where('type', OptionType::SIZE->value)
                        ->orderBy('sort_order')
                        ->pluck('name', 'id')
                    )
                    ->searchable()
                    ->nullable(),

                TextInput::make('price')
                    ->label('Selling Price')
                    ->required()
                    ->numeric()
                    ->prefix('$'),

                TextInput::make('regular_price')
                    ->label('Regular Price')
                    ->numeric()
                    ->prefix('$')
                    ->nullable(),

                TextInput::make('stock_quantity')
                    ->label('Stock Quantity')
                    ->required()
                    ->numeric()
                    ->default(0)
                    ->minValue(0),

                Toggle::make('manage_stock')
                    ->label('Track Stock')
                    ->default(true),

                Toggle::make('is_active')
                    ->label('Active')
                    ->default(true),
            ])
            ->columns(2);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('sku')
            ->columns([
                TextColumn::make('sku')
                    ->label('SKU')
                    ->searchable()
                    ->sortable()
                    ->weight('bold'),

                TextColumn::make('color.name')
                    ->label('Color')
                    ->badge()
                    ->toggleable(),

                TextColumn::make('size.name')
                    ->label('Size')
                    ->badge()
                    ->toggleable(),

                TextColumn::make('price')
                    ->money('USD')
                    ->sortable(),

                TextColumn::make('regular_price')
                    ->money('USD')
                    ->color('gray')
                    ->sortable(),

                TextColumn::make('stock_quantity')
                    ->label('Stock')
                    ->badge()
                    ->color(fn ($state) => $state > 0 ? 'success' : 'danger')
                    ->sortable(),

                IconColumn::make('is_active')
                    ->boolean()
                    ->sortable(),
            ])
            ->headerActions([
                CreateAction::make(),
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
}
