<?php

namespace App\Filament\Resources\Categories;

use App\Models\Category;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class CategoryForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            Section::make('Category Information')
                ->description('Manage your product category information.')
                ->schema([
                    TextInput::make('name')
                        ->label('Category Name')
                        ->required()
                        ->maxLength(255)
                        ->live(onBlur: true)
                        ->afterStateUpdated(
                            fn ($state, callable $set) =>
                                $set('slug', Str::slug($state))
                        ),

                    TextInput::make('slug')
                        ->label('Category Slug')
                        ->required()
                        ->maxLength(255)
                        ->unique(Category::class, 'slug', ignoreRecord: true),

                    FileUpload::make('image')
                        ->label('Category Image')
                        ->image()
                        ->disk('public')
                        ->directory('images/categories')
                        ->visibility('public')
                        ->imageEditor()
                        ->nullable()
                        ->columnSpanFull(),

                    Select::make('is_active')
                        ->label('Status')
                        ->options([
                            1 => 'Active',
                            0 => 'Inactive',
                        ])
                        ->default(1)
                        ->required()
                        ->native(false),

                    RichEditor::make('description')
                        ->label('Category Description')
                        ->columnSpanFull(),
                ])
                ->columns(2),
        ]);
    }
}
