<?php

namespace App\Filament\Resources\Transactions;

use App\Enums\AdminNavigation;
use App\Enums\PaymentOption;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Filament\Resources\Transactions\Pages\ListTransactions;
use App\Filament\Resources\Transactions\Pages\ViewTransaction;
use App\Models\Transaction;
use BackedEnum;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

class TransactionResource extends Resource
{
    protected static ?string $model = Transaction::class;

    protected static string|BackedEnum|null $navigationIcon = null;

    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::ORDER_MANAGEMENT->value;

    protected static ?int $navigationSort = 2;

    public static function getNavigationIcon(): string|BackedEnum|null
    {
        return AdminNavigation::iconFor('transactions');
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Transaction Details')
                    ->components([
                        TextInput::make('trx_id')->label('Merchant Trx ID')->disabled(),
                        TextInput::make('gateway_transaction_id')->label('Gateway Transaction ID')->disabled(),
                        TextInput::make('gateway_trx_id')->label('Gateway Wallet Trx ID')->disabled(),
                        Select::make('order_id')->relationship('order', 'order_number')->disabled(),
                        Select::make('payment_method')->options(PaymentOption::class)->disabled(),
                        Select::make('type')->options(TransactionType::class)->disabled(),
                        Select::make('status')->options(TransactionStatus::class)->disabled(),
                        TextInput::make('currency')->disabled(),
                        TextInput::make('amount')->numeric()->prefix('$')->disabled(),
                        TextInput::make('paid_amount')->numeric()->prefix('$')->disabled(),
                        TextInput::make('fee')->numeric()->prefix('$')->disabled(),
                        TextInput::make('net_amount')->numeric()->prefix('$')->disabled(),
                    ])
                    ->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn ($query) => $query->with(['order:id,order_number', 'user:id,email']))
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('trx_id')
                    ->label('Trx ID')
                    ->copyable()
                    ->searchable()
                    ->sortable()
                    ->weight('bold'),

                TextColumn::make('order.order_number')
                    ->label('Order #')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('payment_method')
                    ->badge()
                    ->sortable(),

                TextColumn::make('type')
                    ->badge()
                    ->color(fn ($state) => ($state instanceof TransactionType ? $state : TransactionType::tryFrom((string) $state))?->color() ?? 'gray')
                    ->sortable(),

                TextColumn::make('amount')
                    ->money('USD')
                    ->sortable(),

                TextColumn::make('currency')
                    ->badge()
                    ->toggleable(isToggledHiddenByDefault: true),

                TextColumn::make('status')
                    ->badge()
                    ->color(fn ($state) => ($state instanceof TransactionStatus ? $state : TransactionStatus::tryFrom((string) $state))?->color() ?? 'gray')
                    ->sortable(),

                TextColumn::make('paid_at')
                    ->dateTime()
                    ->placeholder('—')
                    ->sortable(),

                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('status')->options(TransactionStatus::class),
                SelectFilter::make('type')->options(TransactionType::class),
                SelectFilter::make('payment_method')->options(PaymentOption::class),
            ])
            ->recordActions([
                ViewAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListTransactions::route('/'),
            'view' => ViewTransaction::route('/{record}'),
        ];
    }
}
