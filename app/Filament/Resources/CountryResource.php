<?php
namespace App\Filament\Resources;
use App\Filament\Resources\CountryResource\Pages\Manage;
use App\Models\Country;
use App\Models\PaymentMethod;
use App\Enums\AdminNavigation;
use App\Enums\PaymentOption;
use Filament\Actions\EditAction;
use Filament\Forms\Components\{CheckboxList, TextInput, Toggle};
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\{TextColumn, ToggleColumn};
use Filament\Tables\Table;
use UnitEnum;

class CountryResource extends Resource
{
    protected static ?string $model = Country::class;
    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::SYSTEM->value;
    protected static ?int $navigationSort = 3;
    protected static ?string $navigationLabel = 'Countries';

    public static function getNavigationIcon(): string|\BackedEnum|null
    {
        return AdminNavigation::iconFor('countries');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('code')->required()->length(2)->unique(ignoreRecord: true)->dehydrateStateUsing(fn ($state) => strtoupper($state)),
            TextInput::make('name')->required(),
            TextInput::make('currency_code')->required()->length(3)->dehydrateStateUsing(fn ($state) => strtoupper($state)),
            TextInput::make('exchange_rate')->label('1 USD equals')->numeric()->required()->minValue(0.000001),
            CheckboxList::make('payment_methods')
                ->options(fn () => PaymentMethod::query()->orderBy('name')->pluck('name', 'code')->all()
                    ?: collect(PaymentOption::options())->pluck('label', 'value')->all())
                ->required(),
            Toggle::make('is_active')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([
            TextColumn::make('name')->searchable(),
            TextColumn::make('code'),
            TextColumn::make('currency_code'),
            TextColumn::make('exchange_rate'),
            ToggleColumn::make('is_active'),
        ])->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => Manage::route('/')];
    }
}
