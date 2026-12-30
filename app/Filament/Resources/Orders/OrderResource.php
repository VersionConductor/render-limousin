<?php

namespace App\Filament\Resources\Orders;

use App\Enums\AdminNavigation;
use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Filament\Resources\Orders\Pages\CreateOrder;
use App\Filament\Resources\Orders\Pages\EditOrder;
use App\Filament\Resources\Orders\Pages\ListOrders;
use App\Filament\Resources\Orders\RelationManagers\OrderItemsRelationManager;
use App\Filament\Resources\Orders\RelationManagers\StatusHistoriesRelationManager;
use App\Models\Order;
use App\Services\OrderService;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

class OrderResource extends Resource
{
    protected static ?string $model = Order::class;

    protected static string|BackedEnum|null $navigationIcon = null;

    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::ORDER_MANAGEMENT->value;

    protected static ?int $navigationSort = 1;

    public static function getNavigationIcon(): string|BackedEnum|null
    {
        return AdminNavigation::iconFor('orders');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Customer & Order Details')
                    ->components([
                        TextInput::make('order_number')
                            ->label('Order Number')
                            ->disabled()
                            ->dehydrated(false),

                        TextInput::make('uuid')
                            ->label('Order UUID')
                            ->disabled()
                            ->dehydrated(false),

                        TextInput::make('customer_name')
                            ->required()
                            ->maxLength(255),

                        TextInput::make('customer_email')
                            ->email()
                            ->maxLength(255),

                        TextInput::make('customer_phone')
                            ->required()
                            ->maxLength(20),

                        Select::make('user_id')
                            ->relationship('user', 'email')
                            ->searchable()
                            ->preload()
                            ->label('Associated User Account'),
                    ])
                    ->columns(2),

                Section::make('Shipping Snapshot')
                    ->components([
                        TextInput::make('shipping_recipient_name')
                            ->maxLength(255),
                        TextInput::make('shipping_phone')
                            ->required()
                            ->maxLength(20),
                        TextInput::make('shipping_address_line')
                            ->required()
                            ->maxLength(255)
                            ->columnSpanFull(),
                        TextInput::make('shipping_city')
                            ->required()
                            ->maxLength(255),
                        TextInput::make('shipping_state_province')
                            ->maxLength(255),
                        TextInput::make('shipping_zip_code')
                            ->maxLength(20),
                        TextInput::make('shipping_country_code')
                            ->maxLength(2)
                            ->default('BD'),
                        TextInput::make('courier')
                            ->maxLength(100),
                        TextInput::make('tracking_number')
                            ->maxLength(255),
                    ])
                    ->columns(2),

                Section::make('Status & Payment')
                    ->components([
                        Select::make('status')
                            ->label('Order Status')
                            ->options(OrderStatus::class)
                            ->default(OrderStatus::PENDING->value)
                            ->required(),

                        Select::make('payment_status')
                            ->label('Payment Status')
                            ->options(PaymentStatus::class)
                            ->default(PaymentStatus::PENDING->value)
                            ->required(),

                        Select::make('payment_method')
                            ->label('Payment Method')
                            ->options(PaymentOption::class)
                            ->default(PaymentOption::COD->value)
                            ->required(),

                        TextInput::make('currency')
                            ->maxLength(3)
                            ->default(config('shop.currency', 'USD')),

                        Textarea::make('customer_note')
                            ->rows(2),

                        Textarea::make('admin_note')
                            ->rows(2),
                    ])
                    ->columns(2),

                Section::make('Financial Amounts')
                    ->components([
                        TextInput::make('subtotal_amount')
                            ->required()
                            ->numeric()
                            ->prefix('$'),

                        TextInput::make('discount_amount')
                            ->numeric()
                            ->prefix('$')
                            ->default(0.0),

                        TextInput::make('tax_amount')
                            ->numeric()
                            ->prefix('$')
                            ->default(0.0),

                        TextInput::make('shipping_amount')
                            ->required()
                            ->numeric()
                            ->prefix('$')
                            ->default(0.0),

                        TextInput::make('total_amount')
                            ->required()
                            ->numeric()
                            ->prefix('$'),
                    ])
                    ->columns(5),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn ($query) => $query->with('user:id,email'))
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('order_number')
                    ->label('Order #')
                    ->copyable()
                    ->searchable()
                    ->sortable()
                    ->weight('bold'),

                TextColumn::make('customer_name')
                    ->searchable()
                    ->sortable()
                    ->description(fn (Order $record) => $record->customer_email ?: $record->user?->email),

                TextColumn::make('total_amount')
                    ->money('USD')
                    ->sortable()
                    ->weight('bold'),

                TextColumn::make('status')
                    ->badge()
                    ->color(fn ($state) => ($state instanceof OrderStatus ? $state : OrderStatus::tryFrom((string) $state))?->badgeColor() ?? 'gray')
                    ->sortable(),

                TextColumn::make('payment_status')
                    ->badge()
                    ->color(fn ($state) => ($state instanceof PaymentStatus ? $state : PaymentStatus::tryFrom((string) $state))?->badgeColor() ?? 'gray')
                    ->sortable(),

                TextColumn::make('payment_method')
                    ->badge()
                    ->toggleable()
                    ->sortable(),

                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->options(OrderStatus::class),

                SelectFilter::make('payment_status')
                    ->options(PaymentStatus::class),

                SelectFilter::make('payment_method')
                    ->options(PaymentOption::class),
            ])
            ->recordActions([
                Action::make('advance_status')
                    ->label(fn (Order $record) => ($record->status?->next())?->label() ? "Mark {$record->status->next()->label()}" : 'Advance')
                    ->icon('heroicon-m-arrow-right-circle')
                    ->color('primary')
                    ->visible(fn (Order $record) => $record->status?->next() !== null)
                    ->requiresConfirmation()
                    ->action(function (Order $record) {
                        $next = $record->status?->next();
                        if (! $next) {
                            return;
                        }
                        app(OrderService::class)->transitionStatus($record, $next, null, auth(config('filament.auth.guard', 'admin'))->user());
                        Notification::make()
                            ->title("Order updated to {$next->label()}")
                            ->success()
                            ->send();
                    }),

                Action::make('cancel_order')
                    ->label('Cancel')
                    ->icon('heroicon-m-x-circle')
                    ->color('danger')
                    ->visible(fn (Order $record) => $record->status?->canCancel() ?? false)
                    ->requiresConfirmation()
                    ->modalDescription('Cancelling this order will record a status history entry and automatically restore variant stock.')
                    ->action(function (Order $record) {
                        app(OrderService::class)->transitionStatus(
                            $record,
                            OrderStatus::CANCELLED,
                            'Cancelled by admin — stock restored.',
                            auth(config('filament.auth.guard', 'admin'))->user()
                        );
                        Notification::make()
                            ->title('Order cancelled and stock restored')
                            ->warning()
                            ->send();
                    }),

                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            OrderItemsRelationManager::class,
            StatusHistoriesRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListOrders::route('/'),
            'create' => CreateOrder::route('/create'),
            'edit' => EditOrder::route('/{record}/edit'),
        ];
    }
}
