<?php

namespace App\Filament\Resources\Addresses;

use App\Enums\AddressType;
use App\Enums\AdminNavigation;
use App\Filament\Resources\Addresses\Pages\CreateAddress;
use App\Filament\Resources\Addresses\Pages\EditAddress;
use App\Filament\Resources\Addresses\Pages\ListAddresses;
use App\Models\Address;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

class AddressResource extends Resource
{
    protected static ?string $model = Address::class;

    protected static string|BackedEnum|null $navigationIcon = null;

    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::SYSTEM->value;

    protected static ?int $navigationSort = 2;

    public static function getNavigationIcon(): string|BackedEnum|null
    {
        return AdminNavigation::iconFor('addresses');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Address Details')
                    ->components([
                        Select::make('user_id')
                            ->relationship('user', 'email')
                            ->searchable()
                            ->preload()
                            ->required(),

                        Select::make('address_type')
                            ->options(AddressType::class)
                            ->default(AddressType::SHIPPING->value)
                            ->required(),

                        TextInput::make('recipient_name')
                            ->maxLength(255),

                        TextInput::make('phone')
                            ->required()
                            ->maxLength(20),

                        TextInput::make('address_line')
                            ->required()
                            ->maxLength(255)
                            ->columnSpanFull(),

                        TextInput::make('address_line_2')
                            ->maxLength(255)
                            ->columnSpanFull(),

                        TextInput::make('city')
                            ->required()
                            ->maxLength(100),

                        TextInput::make('state_province')
                            ->maxLength(100),

                        TextInput::make('zip_code')
                            ->maxLength(20),

                        TextInput::make('country_code')
                            ->maxLength(2)
                            ->default('BD')
                            ->required(),

                        Toggle::make('is_default')
                            ->label('Default Address')
                            ->default(false),
                    ])
                    ->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn ($query) => $query->with('user:id,email'))
            ->columns([
                TextColumn::make('user.email')
                    ->label('User')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('address_type')
                    ->badge()
                    ->color(fn ($state) => ($state instanceof AddressType ? $state : AddressType::tryFrom((string) $state))?->color() ?? 'gray')
                    ->sortable(),

                TextColumn::make('recipient_name')
                    ->searchable()
                    ->placeholder('—'),

                TextColumn::make('city')
                    ->searchable()
                    ->sortable(),

                TextColumn::make('country_code')
                    ->label('Country')
                    ->badge()
                    ->sortable(),

                TextColumn::make('phone')
                    ->searchable(),

                IconColumn::make('is_default')
                    ->label('Default')
                    ->boolean()
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('address_type')->options(AddressType::class),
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
            'index' => ListAddresses::route('/'),
            'create' => CreateAddress::route('/create'),
            'edit' => EditAddress::route('/{record}/edit'),
        ];
    }
}
