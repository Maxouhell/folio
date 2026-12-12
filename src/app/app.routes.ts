import { Routes } from '@angular/router';
import { folders } from './catalog';
export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        title: 'Maxime Flahou · Folio 8-bits',
        loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    },
    ...folders.flatMap((folder) =>
        ['', '/:id'].map((suffix) => ({
            path: folder.id + suffix,
            title: folder.label + ' · Maxime Flahou',
            data: { section: folder.id },
            loadComponent: () => import('./pages/folder/folder').then((m) => m.Folder),
        })),
    ),
    {
        path: '**',
        title: 'Page introuvable · Maxime Flahou',
        data: { section: 'missing' },
        loadComponent: () => import('./pages/folder/folder').then((m) => m.Folder),
    },
];
