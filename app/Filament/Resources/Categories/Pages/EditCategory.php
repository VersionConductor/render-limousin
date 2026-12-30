<?php

namespace App\Filament\Resources\Categories\Pages;

use App\Filament\Resources\Categories\CategoryResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditCategory extends EditRecord
{
    protected static string $resource = CategoryResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make()
                ->requiresConfirmation()
                ->successNotificationTitle('Category deleted successfully'),
        ];
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        // Preserve existing image if no new image is uploaded.
        if (blank($data['image'] ?? null) && filled($this->record->image)) {
            $data['image'] = $this->record->image;
        }

        return $data;
    }
}
