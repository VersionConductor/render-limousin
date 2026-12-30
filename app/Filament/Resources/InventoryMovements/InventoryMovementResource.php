<?php

namespace App\Filament\Resources\InventoryMovements;

use App\Enums\AdminNavigation;
use App\Enums\InventoryMovementType;
use App\Filament\Resources\InventoryMovements\Pages\ListInventoryMovements;
use App\Models\InventoryMovement;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

class InventoryMovementResource extends Resource
{
    protected static ?string $model = InventoryMovement::class;

    protected static string|BackedEnum|null $navigationIcon = null;

    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::SHOP_MANAGEMENT->value;

    protected static ?string $navigationParentItem = 'Products';

    protected static ?int $navigationSort = 2;

    protected static ?string $navigationLabel = 'Inventory Ledger';

    public static function getNavigationIcon(): string|BackedEnum|null
    {
        return AdminNavigation::iconFor('inventory_movements');
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn ($query) => $query->with(['variant.product:id,name', 'user:id,email']))
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('variant.sku')
                    ->label('Variant SKU')
                    ->searchable()
                    ->sortable()
                    ->weight('bold')
                    ->description(fn (InventoryMovement $record) => $record->variant?->product?->name),

                TextColumn::make('type')
                    ->badge()
                    ->color(fn ($state) => ($state instanceof InventoryMovementType ? $state : InventoryMovementType::tryFrom((string) $state))?->color() ?? 'gray')
                    ->sortable(),

                TextColumn::make('quantity_change')
                    ->label('Delta')
                    ->badge()
                    ->color(fn (int $state) => $state >= 0 ? 'success' : 'danger')
                    ->formatStateUsing(fn (int $state) => $state > 0 ? "+{$state}" : (string) $state)
                    ->sortable(),

                TextColumn::make('quantity_after')
                    ->label('Stock After')
                    ->numeric()
                    ->sortable(),

                TextColumn::make('user.email')
                    ->label('Actor')
                    ->placeholder('System'),

                TextColumn::make('note')
                    ->limit(50)
                    ->placeholder('—'),

                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('type')->options(InventoryMovementType::class),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListInventoryMovements::route('/'),
        ];
    }
}
