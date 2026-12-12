import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { folders, parseFolder } from '../../catalog';

@Component({
    selector: 'app-folder',
    imports: [RouterLink],
    templateUrl: './folder.html',
    styleUrl: './folder.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Folder {
    readonly section = input.required<string>();
    readonly id = input<string>();

    private readonly http = inject(HttpClient);

    protected readonly valid = computed(() =>
        folders.some((folder) => folder.id === this.section()),
    );
    protected readonly data = rxResource({
        params: () => (this.valid() ? this.section() : undefined),
        stream: ({ params }) =>
            this.http.get<unknown>('configs/' + params + '.json').pipe(map(parseFolder)),
    });
    protected readonly entry = computed(() => {
        if (!this.data.hasValue()) {
            return undefined;
        }

        return this.data.value().entries.find((entry) => entry.id === this.id());
    });
}
