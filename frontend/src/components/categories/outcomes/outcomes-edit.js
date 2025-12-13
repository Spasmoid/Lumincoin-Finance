import {HttpUtils} from "../../../utils/http-utils";

export class OutcomesEdit {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            return this.openNewRoute('/');
        }

        this.input = document.getElementById('input-name');

        this.getOutcome().then();
    }

    async getOutcome() {
        const result = await HttpUtils.request('/categories/expense/' + this.id);
        if (result.error || !result.response.id || !result.response.title) {
            alert(result.response.message);
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        this.showOutcome(result.response);
    }

    showOutcome(outcome) {
        this.input.value = outcome.title;

        document.getElementById('save-button').addEventListener('click', this.saveChanges.bind(this));
    }

    async saveChanges() {
        this.input.classList.remove('is-invalid');

        if (this.input.value) {
            const result = await HttpUtils.request('/categories/expense/' + this.id, 'PUT', true, {title: this.input.value});

            if (result.error || !result.response.id || !result.response.title) {
                alert(result.response.message);
                return result.redirect ? this.openNewRoute(result.redirect) : null;
            }

            return this.openNewRoute('/outcomes-list');
        }

        this.input.classList.add('is-invalid');
    }
}