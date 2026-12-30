<?php

namespace App\Filament\Resources\Categories;

use Filament\Infolists\Components\IconEntry;
use Filament\Infolists\Components\ImageEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class CategoryInfolist
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Category Information')
                ->schema([
                    ImageEntry::make('image')
                        ->label('Category Image')
                        ->disk('public')
                        ->visibility('public')
                        ->defaultImageUrl(null)
                        ->columnSpanFull(),

                    TextEntry::make('name')
                        ->label('Category Name'),

                    TextEntry::make('slug')
                        ->label('Slug')
                        ->copyable(),

                    IconEntry::make('is_active')
                        ->label('Status')
                        ->boolean(),

                    TextEntry::make('description')
                        ->label('Description')
                        ->html()
                        ->columnSpanFull(),

                    TextEntry::make('created_at')
                        ->label('Created At')
                        ->dateTime(),

                    TextEntry::make('updated_at')
                        ->label('Updated At')
                        ->dateTime(),
                ])
                ->columns(2),
        ]);
    }
}
