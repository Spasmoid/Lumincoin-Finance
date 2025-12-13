import {HttpUtils} from "../../../utils/http-utils";

export class IncomesCreate {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        this.input = document.getElementById("input-name");
        document.getElementById("create-button").addEventListener("click", this.createIncome.bind(this));
    }

    async createIncome() {
        this.input.classList.remove('is-invalid');

        if (this.input.value) {
            const result = await HttpUtils.request('/categories/income', 'POST', true, {title: this.input.value});

            if (result.error || !result.response.id || !result.response.title) {
                alert(result.response.message);
                return result.redirect ? this.openNewRoute(result.redirect) : null;
            }

            return this.openNewRoute('/incomes-list');
        }

        this.input.classList.add('is-invalid');
    }
}