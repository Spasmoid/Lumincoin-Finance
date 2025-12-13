import {HttpUtils} from "../../../utils/http-utils";

export class IncomesDelete {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            return this.openNewRoute('/');
        }

        this.deleteIncome().then();
    }

    async deleteIncome() {
        const result = await HttpUtils.request('/categories/income/' + this.id, 'DELETE', true, {});

        if (result.error) {
            alert(result.response.message);
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        return this.openNewRoute('/incomes-list');
    }
}