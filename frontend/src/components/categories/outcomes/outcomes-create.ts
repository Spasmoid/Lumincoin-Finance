import {HttpUtils} from "../../../utils/http-utils";
import {DefaultResponseType} from "../../../types/default-response.type";
import {CategoryResponseType} from "../../../types/categories-response.type";

export class OutcomesCreate {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly input: HTMLElement | null;
    readonly createButton: HTMLElement | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        this.input = document.getElementById("input-name");

        this.createButton = document.getElementById("create-button");
        if (this.createButton) {
            this.createButton.addEventListener("click", this.createOutcome.bind(this));
        }
    }

    private async createOutcome(): Promise<void> {
        if (!this.input) return;
        this.input.classList.remove('is-invalid');

        if ((this.input as HTMLInputElement).value) {
            const result: DefaultResponseType | CategoryResponseType = await HttpUtils.request('/categories/expense', 'POST', true, {title: (this.input as HTMLInputElement).value});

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