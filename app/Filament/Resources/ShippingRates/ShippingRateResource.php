<?php

namespace App\Filament\Resources\ShippingRates;

use App\Filament\Resources\ShippingRates\Pages\CreateShippingRate;
use App\Filament\Resources\ShippingRates\Pages\EditShippingRate;
use App\Filament\Resources\ShippingRates\Pages\ListShippingRates;
use App\Models\ShippingRate;
use BackedEnum;
use UnitEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class ShippingRateResource extends Resource
{
    protected static ?string $model = ShippingRate::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedTruck;

    protected static string|UnitEnum|null $navigationGroup = 'Order Management';

    protected static ?int $navigationSort = 3;

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Shipping Zone & Rate Details')
                    ->components([
                        TextInput::make('name')
                            ->label('Shipping Method Name')
                            ->required()
                            ->placeholder('e.g. Inside Dhaka (Standard)')
                            ->maxLength(255),

                        TextInput::make('code')
                            ->label('Unique Code')
                            ->required()
                            ->placeholder('e.g. inside_dhaka_standard')
                            ->unique(ShippingRate::class, 'code', ignoreRecord: true)
                            ->maxLength(100),

                        Select::make('zone_type')
                            ->label('Delivery Zone')
                            ->options([
                                'inside_dhaka' => 'Inside Dhaka',
                                'dhaka_suburbs' => 'Dhaka Suburbs (Gazipur, Narayanganj, etc.)',
                                'outside_dhaka' => 'Outside Dhaka (Rest of Bangladesh)',
                                'all' => 'All Locations',
                            ])
                            ->default('inside_dhaka')
                            ->required(),

                        TextInput::make('cost')
                            ->label('Shipping Cost')
                            ->numeric()
                            ->prefix('$')
                            ->required()
                            ->default(0.00),

                        TextInput::make('free_shipping_threshold')
                            ->label('Free Shipping Order Minimum (Threshold)')
                            ->numeric()
                            ->prefix('$')
                            ->placeholder('e.g. 150.00 (leave blank if no free shipping)')
                            ->helperText('Orders with a subtotal equal or greater than this will receive free shipping.'),

                        TextInput::make('estimated_delivery')
                            ->label('Estimated Delivery Time')
                            ->placeholder('e.g. 24-48 Hours')
                            ->maxLength(100),

                        TextInput::make('sort_order')
                            ->label('Display Order')
                            ->numeric()
                            ->default(0),

                        Toggle::make('is_active')
                            ->label('Active')
                            ->default(true),

                        Toggle::make('is_default')
                            ->label('Default Method for Zone')
                            ->default(false),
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

                TextColumn::make('zone_type')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'inside_dhaka' => 'success',
                        'dhaka_suburbs' => 'warning',
                        'outside_dhaka' => 'info',
                        default => 'gray',
                    }),

                TextColumn::make('cost')
                    ->money('USD')
                    ->sortable(),

                TextColumn::make('free_shipping_threshold')
                    ->label('Free Over')
                    ->money('USD')
                    ->placeholder('N/A'),

                TextColumn::make('estimated_delivery'),

                IconColumn::make('is_active')
                    ->boolean()
                    ->label('Active'),

                IconColumn::make('is_default')
                    ->boolean()
                    ->label('Default'),
            ])
            ->actions([
                EditAction::make(),
            ])
            ->bulkActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListShippingRates::route('/'),
            'create' => CreateShippingRate::route('/create'),
            'edit' => EditShippingRate::route('/{record}/edit'),
        ];
    }
}
