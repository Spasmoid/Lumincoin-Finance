import {HttpUtils} from "../../../utils/http-utils";
import {DefaultResponseType} from "../../../types/default-response.type";
import {CategoryResponseType, CategoryType} from "../../../types/categories-response.type";

export class OutcomesEdit {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly id: string | null;
    readonly input: HTMLElement | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;
        this.input = document.getElementById('input-name');

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            this.openNewRoute('/').then();
            return;
        }

        this.getOutcome().then();
    }

    private async getOutcome(): Promise<void> {
        const result: DefaultResponseType | CategoryResponseType = await HttpUtils.request('/categories/expense/' + this.id);
        if (result.error) {
            if ('redirect' in result) {
                this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                return;
            }
        }
        if (!('id' in result.response) || !('title' in result.response)) return;
        if (!result.response.id || !result.response.title) return;

        this.showOutcome(result.response);
    }

    private showOutcome(outcome: CategoryType): void {
        if (!this.input) return;
        (this.input as HTMLInputElement).value = outcome.title;

        const saveBtn = document.getElementById('save-button');
        if (saveBtn) {
            saveBtn.addEventListener('click', this.saveChanges.bind(this));
        }
    }

    private async saveChanges(): Promise<void> {
        if (!this.input) return;
        this.input.classList.remove('is-invalid');

        if ((this.input as HTMLInputElement).value) {
            const result: DefaultResponseType | CategoryResponseType = await HttpUtils.request('/categories/expense/' + this.id, 'PUT', true, {title: (this.input as HTMLInputElement).value});

            if (result.error) {
                if ('redirect' in result) {
                    this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                    return;
                }
            }
            if (!('id' in result.response) || !('title' in result.response)) return;
            if (!result.response.id || !result.response.title) return;

            await this.openNewRoute('/outcomes-list');
            return;
        }

        this.input.classList.add('is-invalid');
    }
}