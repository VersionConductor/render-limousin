<?php

namespace App\Filament\Resources\Orders\RelationManagers;

use App\Models\Product;
use App\Models\ProductDetail;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class OrderItemsRelationManager extends RelationManager
{
    protected static string $relationship = 'orderItems';

    protected static ?string $title = 'Order Line Items';

    public function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('product_id')
                    ->relationship('product', 'name')
                    ->searchable()
                    ->preload()
                    ->required()
                    ->live()
                    ->afterStateUpdated(function ($state, callable $set) {
                        $product = Product::find($state);
                        $set('product_name', $product?->name);
                    }),

                Select::make('product_variant_id')
                    ->label('Variant')
                    ->options(fn ($get) => ProductDetail::where('product_id', $get('product_id'))->pluck('sku', 'id'))
                    ->searchable()
                    ->live()
                    ->afterStateUpdated(function ($state, callable $set) {
                        $variant = ProductDetail::with(['color', 'size'])->find($state);
                        if ($variant) {
                            $set('sku', $variant->sku);
                            $set('color', $variant->color?->name);
                            $set('size', $variant->size?->name);
                            $set('unit_price', $variant->price);
                        }
                    }),

                TextInput::make('product_name')
                    ->required()
                    ->maxLength(255),

                TextInput::make('sku')
                    ->maxLength(255),

                TextInput::make('quantity')
                    ->required()
                    ->numeric()
                    ->default(1)
                    ->minValue(1),

                TextInput::make('unit_price')
                    ->label('Unit Price')
                    ->required()
                    ->numeric()
                    ->prefix('$'),

                TextInput::make('total_amount')
                    ->label('Line Total')
                    ->required()
                    ->numeric()
                    ->prefix('$'),
            ])
            ->columns(2);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('product_name')
            ->columns([
                TextColumn::make('product_name')
                    ->label('Product')
                    ->searchable()
                    ->weight('bold')
                    ->description(fn ($record) => trim(implode(' / ', array_filter([$record->sku, $record->color, $record->size])))),

                TextColumn::make('quantity')
                    ->numeric()
                    ->badge()
                    ->sortable(),

                TextColumn::make('unit_price')
                    ->label('Unit Price')
                    ->money('USD')
                    ->sortable(),

                TextColumn::make('total_amount')
                    ->label('Total')
                    ->money('USD')
                    ->weight('bold')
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
