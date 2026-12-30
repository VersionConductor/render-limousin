<?php
namespace App\Filament\Resources;
use App\Filament\Resources\PaymentMethodResource\Pages\Manage;
use App\Enums\AdminNavigation;
use App\Models\PaymentMethod;
use Filament\Actions\EditAction;
use Filament\Forms\Components\{TextInput, Toggle};
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\{TextColumn, ToggleColumn};
use Filament\Tables\Table;
use UnitEnum;

class PaymentMethodResource extends Resource
{
    protected static ?string $model = PaymentMethod::class;
    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::SYSTEM->value;
    protected static ?int $navigationSort = 4;
    protected static ?string $navigationLabel = 'Payment Methods';

    public static function getNavigationIcon(): string|\BackedEnum|null
    {
        return AdminNavigation::iconFor('payment_methods');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([TextInput::make('name')->required(), Toggle::make('is_enabled')]);
    }

    public static function table(Table $table): Table
    {
        return $table->columns([TextColumn::make('name'), ToggleColumn::make('is_enabled')])->recordActions([EditAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => Manage::route('/')];
    }
}
