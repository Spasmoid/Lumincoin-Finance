import {HttpUtils} from "../utils/http-utils";

export class Main {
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
    }

    async getIncomeCategories() {
        const result = await HttpUtils.request('/categories/income');

        if (result.error || result.response.length <= 0) {
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        return result.response;
    }

    async getOutcomeCategories() {
        const result = await HttpUtils.request('/categories/expense');

        if (result.error || result.response.length <= 0) {
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        return result.response;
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

        this.incomes = this.getIncomeOperations(result.response);
        this.outcomes = this.getOutcomeOperations(result.response);

        this.loadCharts().then();
    }

    async loadOperations(period) {
        const result = await HttpUtils.request('/operations?period=' + period);

        if (result.error) {
            const message = result.response && result.response.message ? result.response.message : 'Произошла ошибка при загрузке операций';
            alert(message);
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        this.incomes = this.getIncomeOperations(result.response);
        this.outcomes = this.getOutcomeOperations(result.response);

        this.loadCharts().then();
    }

    getIncomeOperations(operations) {
        if (operations && operations.length > 0) {
            return operations.filter(operation => operation.type === 'income');
        }
        return [];
    }

    getOutcomeOperations(operations) {
        if (operations && operations.length > 0) {
            return operations.filter(operation => operation.type === 'expense');
        }
        return [];
    }

    async loadCharts() {
        let pieChartIncomeCanvas = $('#pie-chart-income').get(0).getContext('2d');
        let pieChartOutcomeCanvas = $('#pie-chart-outcome').get(0).getContext('2d');
        // let pieData = {
        //     labels: [
        //         'Red',
        //         'Orange',
        //         'Yellow',
        //         'Green',
        //         'Blue',
        //     ],
        //     datasets: [
        //         {
        //             data: [700,500,400,600,300],
        //             backgroundColor : ['#DC3545', '#FD7E14', '#FFC107', '#20C997', '#0D6EFD'],
        //         }
        //     ]
        // }

        const incomeCategories = await this.getIncomeCategories();
        let incomeLabels = [];
        if (incomeCategories && incomeCategories.length > 0) {
            for (let i = 0; i < incomeCategories.length; i++) {
                incomeLabels.push(incomeCategories[i].title);
            }
            incomeLabels.push('Без категории');
        }
        let pieDataIncome = {
            labels: incomeLabels,
            datasets: [
                {
                    data: this.getSumsByCategory(Array.from(await this.getIncomeCategories().then()), this.incomes),
                    backgroundColor: this.generateColors(this.getSumsByCategory(Array.from(await this.getIncomeCategories().then()), this.incomes))
                }
            ]
        };

        const outcomeCategories = await this.getOutcomeCategories();
        let outcomeLabels = [];
        if (outcomeCategories && outcomeCategories.length > 0) {
            for (let i = 0; i < outcomeCategories.length; i++) {
                outcomeLabels.push(outcomeCategories[i].title);
            }
            outcomeLabels.push('Без категории');
        }
        let pieDataOutcome = {
            labels: outcomeLabels,
            datasets: [
                {
                    data: this.getSumsByCategory(Array.from(await this.getOutcomeCategories().then()), this.outcomes),
                    backgroundColor: this.generateColors(this.getSumsByCategory(Array.from(await this.getOutcomeCategories().then()), this.outcomes))
                }
            ]
        };

        let pieOptions = {
            maintainAspectRatio : false,
            responsive : true,
        }

        new Chart(pieChartIncomeCanvas, {
            type: 'pie',
            data: pieDataIncome,
            options: pieOptions
        });
        new Chart(pieChartOutcomeCanvas, {
            type: 'pie',
            data: pieDataOutcome,
            options: pieOptions
        });

        console.log(Array.from(await this.getIncomeCategories().then()));
        console.log(this.incomes);
        console.log(this.getSumsByCategory(Array.from(await this.getIncomeCategories().then()), this.incomes));
    }

    getSumsByCategory(categories, operations) {
        let sums = [];
        if (categories && operations) {
            categories.forEach(category => {
                let categorizedSum = 0;
                operations.forEach(operation => {
                    if (operation.category) {
                        if (operation.category === category.title) {
                            categorizedSum += operation.amount;
                        }
                    }
                });
                sums.push(categorizedSum);
            });

            let uncategorizedSum = 0;
            operations.forEach(operation => {
                if (!operation.category) {
                    uncategorizedSum += operation.amount;
                }
            });
            sums.push(uncategorizedSum);
        }
        return sums;
    }

    generateColors(array) {
        const defaultColors = ['#DC3545', '#FD7E14', '#FFC107', '#20C997', '#0D6EFD'];
        if (array.length <= defaultColors.length) {
            return defaultColors;
        }

        let generatedColors = [...defaultColors];

        for (let c = 0; c < (array.length - defaultColors.length); c++) {
            let letters = '0123456789ABCDEF';
            let color = '#';
            for (let i = 0; i < 6; i++) {
                color += letters[Math.floor(Math.random() * 16)];
            }
            generatedColors.push(color);
        }

        return generatedColors;
    }
}