import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    inject,
    signal,
    viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { nextIndex, parentPath } from './catalog';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, RouterLink],
    templateUrl: './app.html',
    styleUrl: './app.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
    private readonly router = inject(Router);
    private readonly screen = viewChild.required<ElementRef<HTMLElement>>('screen');

    protected readonly path = signal('/');
    protected readonly announcement = signal('');

    private selected: HTMLElement | null = null;
    private renderedPath: string | null = null;

    constructor() {
        this.router.events
            .pipe(
                filter((event): event is NavigationEnd => event instanceof NavigationEnd),
                takeUntilDestroyed(),
            )
            .subscribe((event) => this.path.set(event.urlAfterRedirects));

        afterRenderEffect(() => {
            const path = this.path();
            const screen = this.screen().nativeElement;
            if (path === this.renderedPath) {
                return;
            }

            this.selected?.removeAttribute('data-selected');
            this.selected = null;
            if (this.renderedPath !== null) {
                screen.focus({ preventScroll: true });
                screen.scrollTop = 0;
                this.announcement.set(
                    path === '/' ? 'Accueil' : 'Dossier ' + path.slice(1).replaceAll('/', ', '),
                );
            }
            this.renderedPath = path;
        });
    }

    protected remember(event: FocusEvent): void {
        const target = event.target;
        if (target instanceof HTMLElement && target.matches('[data-entry]')) {
            this.selected?.removeAttribute('data-selected');
            this.selected = target;
            target.setAttribute('data-selected', '');
        }
    }

    protected move(direction: number): void {
        const entries = Array.from(
            this.screen().nativeElement.querySelectorAll<HTMLElement>('[data-entry]'),
        );
        if (!entries.length) {
            this.screen().nativeElement.scrollBy({ top: direction * 80 });
            return;
        }

        const currentIndex = this.selected ? entries.indexOf(this.selected) : -1;
        const index = nextIndex(currentIndex, direction, entries.length);

        entries[index]?.focus();
    }

    protected open(): void {
        const screen = this.screen().nativeElement;
        const entry =
            this.selected && screen.contains(this.selected)
                ? this.selected
                : screen.querySelector<HTMLElement>('[data-entry]');
        entry?.click();
    }

    protected back(): void {
        if (this.path() !== '/') {
            void this.router.navigateByUrl(parentPath(this.path()));
        }
    }

    protected keyboard(event: KeyboardEvent): void {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                this.move(1);
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.move(-1);
                break;
            case 'ArrowLeft':
            case 'Escape':
                event.preventDefault();
                this.back();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.open();
                break;
        }
    }
}
