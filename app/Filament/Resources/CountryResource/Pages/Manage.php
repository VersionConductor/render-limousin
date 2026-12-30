<?php
namespace App\Filament\Resources\CountryResource\Pages;
use App\Filament\Resources\CountryResource;
use Filament\Resources\Pages\ManageRecords;

class Manage extends ManageRecords
{
    protected static string $resource = CountryResource::class;

    protected function getHeaderActions(): array
    {
        return [\Filament\Actions\CreateAction::make()];
    }
}
