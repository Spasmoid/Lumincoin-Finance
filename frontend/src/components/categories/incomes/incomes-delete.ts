import {HttpUtils} from "../../../utils/http-utils";
import {DefaultResponseType} from "../../../types/default-response.type";

export class IncomesDelete {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly id: string | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            this.openNewRoute('/').then();
            return;
        }

        this.deleteIncome().then();
    }

    private async deleteIncome(): Promise<void> {
        const result: DefaultResponseType = await HttpUtils.request('/categories/income/' + this.id, 'DELETE', true, {});

        if (result.error) {
            if ('redirect' in result) {
                this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                return;
            }
            return;
        }

        await this.openNewRoute('/incomes-list');
        return;
    }
}