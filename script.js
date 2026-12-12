const sliders = document.querySelectorAll('input[type="range"]');
const checkboxes = document.querySelectorAll(".activate-processes input[type='checkbox']");

const dt_slider = document.getElementById('dt_slider');
const k_slider = document.getElementById('k_slider');
const b_slider = document.getElementById('b_slider');
const n_slider = document.getElementById('n_slider');
const d_slider = document.getElementById('d_slider');
const r_slider = document.getElementById('r_slider');

let dt = Number(dt_slider.value);
let k = Number(k_slider.value);
let b = Number(b_slider.value);
let n = Number(n_slider.value);
let d = Number(d_slider.value);
let r = Number(r_slider.value);

let time = [];
let susceptible = [];
let infected = [];
let recovered = [];
let dead = [];

let death_active = false;
let reinfection_active = false;

function run_simulation(){
    time = [0];
    susceptible = [n];
    infected = [1 - n];
    recovered = [0];
    dead = [0];

    for(let i = 1; i < 50 / dt; i++){
        time.push(dt * i);

        re_prime = reinfection_active ? r * infected[i - 1] * recovered[i - 1] : 0;
        d_prime = death_active ? d * infected[i - 1] : 0;

        s_prime = -k * infected[i - 1] * susceptible[i - 1];
        r_prime = b * infected[i - 1] - re_prime;
        i_prime = -s_prime - r_prime - d_prime;

        susceptible.push(susceptible[i - 1] + s_prime * dt);
        infected.push(infected[i - 1] + i_prime * dt);
        recovered.push(recovered[i - 1] + r_prime * dt);
        dead.push(dead[i - 1] + d_prime * dt);
    }

    draw_graph();
}

const model_ctx = document.getElementById('model');
const model = new Chart(model_ctx, {
    type: 'line',
    data: {
        labels: time,
        datasets: [
            {
                label: 'Susceptible',
                data: susceptible
            },
            {
                label: 'Infected',
                data: infected
            },
            {
                label: 'Recovered',
                data: recovered
            },
            {
                label: 'Dead',
                data: dead,
                hidden: !death_active
            }
        ]
    },
    options: {
        scales: {
            x: {
                type: 'linear',
                ticks: {
                    stepSize: 2
                }
            }
        },
        plugins: {
            legend: {
                labels: {
                    filter: (legendItem, chartData) => {
                        return !chartData.datasets[legendItem.datasetIndex].hidden;
                    }
                }
            }
        }
    }
});

function draw_graph(){
    model.data.labels = time;
    model.data.datasets[0].data = susceptible;
    model.data.datasets[1].data = infected;
    model.data.datasets[2].data = recovered;
    model.data.datasets[3].data = dead;
    model.data.datasets[3].hidden = !death_active;

    model.update();
}

sliders.forEach((slider) => {
    slider.addEventListener('input', (event) => {
        const val = event.target.closest('.control-slider').querySelector('.val');
        val.textContent = event.target.value;

        dt = Number(dt_slider.value);
        k = Number(k_slider.value);
        b = Number(b_slider.value);
        n = Number(n_slider.value);
        d = Number(d_slider.value);
        r = Number(r_slider.value);

        run_simulation();
    });
});

checkboxes.forEach((checkbox) => {
    checkbox.addEventListener('input', (event) => {
        if(checkbox?.id === 'death_active'){
            death_active = checkbox.checked;
            run_simulation();
        }else if(checkbox?.id === 'reinfection_active'){
            reinfection_active = checkbox.checked;
            run_simulation();
        }
    });
});

run_simulation();


// simulation
const sim_canvas = document.getElementById('simulation');
const ctx = sim_canvas.getContext('2d');

class Dot{
    constructor(x, y, status){
        this.x = x;
        this.y = y;
        this.radius = 20;
        this.color = 'green';
        this.status = status;

        this.vx = 5;
        this.vy = 5;
    }

    handleMovement(){
        this.x += this.vx;
        this.y += this.vy;

        if(this.x + this.radius + this.vx > sim_canvas.width){
            this.vx = -Math.abs(this.vx);
        }else if(this.x - this.radius + this.vx < 0){
            this.vx = Math.abs(this.vx);
        }

        if(this.y + this.radius + this.vy > sim_canvas.height){
            this.vy = -Math.abs(this.vy);
        }else if(this.y - this.radius + this.vy < 0){
            this.vy = Math.abs(this.vy);
        }

        this.vx += (Math.random() * 2 - 1) / 3;
        this.vy += (Math.random() * 2 - 1) / 3;

        this.vx = Math.max(-30, this.vx);
        this.vx = Math.min(30, this.vx);
        this.vy = Math.max(-30, this.vy);
        this.vy = Math.min(30, this.vy);
    }

    handleCollisions(other){
        let dx = this.x - other.x;
        let dy = this.y - other.y;
        let size = this.radius + other.radius;

        if(dx * dx + dy * dy < size * size){
            this.vx = -other.vx;
            this.vy = -other.vy;

            if(this.status === 'susceptible' && other.status === 'infected' && Math.random() <= k){
                this.status = 'infected';
            }
        }
    }

    update(){
        this.handleMovement();

        for(let i = 0; i < dots.length; i++){
            if(dots[i] != this){
                this.handleCollisions(dots[i]);
            }
        }

        if(this.status === 'susceptible'){
            this.color = 'green';
        }else if(this.status === 'infected'){
            this.color = 'red';
            if(Math.random() <= b * 0.01){
                this.status = 'recovered';
            }
        }else if(this.status === 'recovered'){
            this.color = 'blue';
        }
    }

    draw(ctx){
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

const dots = [];
const count = 15;
for(let i = 0; i < count; i++){
    let x = Math.random() * (sim_canvas.width - 100) + 50;
    let y = Math.random() * (sim_canvas.height - 75) + 37.5;
    let status = 'susceptible';
    if(Math.random() > 0.9){
        status = 'infected';
    }

    dots.push(new Dot(x, y, status));
}

function animate(){
    ctx.clearRect(0, 0, sim_canvas.width, sim_canvas.height);
    for(let i = 0; i < dots.length; i++){
        dots[i].update();
        dots[i].draw(ctx);
    }
    requestAnimationFrame(animate);
}
animate();