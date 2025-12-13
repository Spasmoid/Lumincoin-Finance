import {HttpUtils} from "../../utils/http-utils";

export class List {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        this.loadOperations('today').then();
        this.initEvents();
    }

    initEvents() {
        const radioButtons = document.querySelectorAll('input[type=radio]');

        this.dateFrom = document.getElementById('date-from');
        this.dateUntil = document.getElementById('date-until');
        const today = new Date().toISOString().split('T')[0];
        this.dateFrom.value = today;
        this.dateUntil.value = today;

        radioButtons.forEach(radioButton => {
            radioButton.addEventListener('change', (e) => {
                if (e.target.checked) {

                    if (e.target.value === 'interval') {
                        this.dateFrom.removeAttribute('disabled');
                        this.dateUntil.removeAttribute('disabled');
                        this.onDateChange();

                    } else {
                        this.dateFrom.setAttribute('disabled', 'disabled');
                        this.dateUntil.setAttribute('disabled', 'disabled');
                        this.loadOperations(e.target.value).then();
                    }
                }
            });
        });

        this.dateFrom.addEventListener('change', () => this.onDateChange());
        this.dateUntil.addEventListener('change', () => this.onDateChange());
    }

    onDateChange() {
        const from = this.dateFrom.value;
        const until = this.dateUntil.value;

        if ((!from || !until) || (from > until)) {
            return;
        }

        this.loadOperationsInterval(from, until).then();
    }

    async loadOperationsInterval(from, until) {

        const result = await HttpUtils.request(`/operations?period=interval&dateFrom=${from}&dateTo=${until}`);

        if (result.error) {
            const message = result.response && result.response.message ? result.response.message : 'Произошла ошибка при загрузке операций по текущему интервалу';
            alert(message);
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        this.showOperations(result.response);
    }

    async loadOperations(period) {
        const result = await HttpUtils.request('/operations?period=' + period);

        if (result.error) {
            const message = result.response && result.response.message ? result.response.message : 'Произошла ошибка при загрузке операций';
            alert(message);
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        this.showOperations(result.response);
    }

    showOperations(operations) {
        const operationsEl = document.getElementById('operations');
        operationsEl.innerHTML = '';
        const emptyMessageElement = document.getElementById('empty-message');
        emptyMessageElement.classList.add('d-none');

        if (operations && operations.length > 0) {
            for (let i = 0; i < operations.length; i++) {
                const trElement = document.createElement('tr');
                trElement.insertCell().innerText = i + 1;
                const typeClass = operations[i].type === 'income' ? 'text-success' : 'text-danger';
                const typeText  = operations[i].type === 'income' ? 'доход' : 'расход';
                trElement.insertCell().innerHTML = '<span class=' + typeClass + '>'+ typeText + '</span>';
                trElement.insertCell().innerText = operations[i].category ? operations[i].category : 'Без категории';
                trElement.insertCell().innerText = operations[i].amount + '$';
                trElement.insertCell().innerText = operations[i].date.split('-').reverse().join('.');
                trElement.insertCell().innerText = operations[i].comment;
                const cell = trElement.insertCell();
                cell.innerHTML = '<a href="javascript:void(0)" style="margin-right: 5px" data-toggle="modal" data-target="#modal-default" class="delete-button" data-id="' + operations[i].id + '"><i class="fas fa-trash"></i></a>\n' + '<a href="/edit?id=' + operations[i].id + '"><i class="fas fa-pen"></i></a>';
                operationsEl.appendChild(trElement);

                const deleteBtn = cell.querySelector('.delete-button');
                deleteBtn.addEventListener('click', (e) => {
                    const id = e.currentTarget.dataset.id;
                    document.getElementById('confirm-delete').href = `/delete?id=${id}`;
                });
            }
        } else {
            emptyMessageElement.classList.remove('d-none');
        }
    }
}