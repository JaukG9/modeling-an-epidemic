// define all sliders and checkboxes
const sliders = document.querySelectorAll('input[type="range"]');
const checkboxes = document.querySelectorAll(".activate-processes input[type='checkbox']");

const dt_slider = document.getElementById('dt_slider');
const k_slider = document.getElementById('k_slider');
const b_slider = document.getElementById('b_slider');
const n_slider = document.getElementById('n_slider');
const d_slider = document.getElementById('d_slider');
const r_slider = document.getElementById('r_slider');

const reset_button = document.getElementById('reset');
const step_button = document.getElementById('step');
const run_button = document.getElementById('run');
const pause_button = document.getElementById('pause');

// get values for graph
let dt = Number(dt_slider.value);
let k = Number(k_slider.value);
let b = Number(b_slider.value);
let n = Number(n_slider.value);
let d = Number(d_slider.value);
let r = Number(r_slider.value);
let death_active = false;
let reinfection_active = false;

// points for the lines
let time = [];
let susceptible = [];
let infected = [];
let recovered = [];
let dead = [];

// create the graph
function model_sir(){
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

// create the model object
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

// draw the graph
function draw_graph(){
    model.data.labels = time;
    model.data.datasets[0].data = susceptible;
    model.data.datasets[1].data = infected;
    model.data.datasets[2].data = recovered;
    model.data.datasets[3].data = dead;
    model.data.datasets[3].hidden = !death_active;

    model.update();
}

// event listeners for sliders & checkboxes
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

reset_button.addEventListener('click', () => {
    dots = [];
    createDots();
    running = false;
    animate();
});

step_button.addEventListener('click', () => {
    running = false;

    ctx.clearRect(0, 0, sim_canvas.width, sim_canvas.height);

    for(let i = 0; i < dots.length; i++){
        dots[i].update(1000 / 60 * 50);
        dots[i].draw(ctx);
    }
});

run_button.addEventListener('click', () => {
    running = true;
    animate();
});

pause_button.addEventListener('click', () => {
    running = false;
});

// run the SIR model
model_sir();


// create the simulation canvas
const sim_canvas = document.getElementById('simulation');
const ctx = sim_canvas.getContext('2d');
let moving_sim = false;
let running = false;

// define the dot object (for use in simulation)
class Dot{
    // construct the dot object
    constructor(id, x, y, vx, vy, status){
        this.id = id;

        this.x = x;
        this.y = y;
        this.radius = 20;
        this.color = 'green';
        this.status = status;

        this.posX = x;
        this.posY = y;
        this.timer = 0;

        this.vx = vx;
        this.vy = vy;
    }

    // move the dot object
    handleMovement(timeScale){
        if(!moving_sim){
            if(this.timer > 4){
                this.x = this.posX + (Math.random() * this.radius / 2 - this.radius / 4) * .3;
                this.y = this.posY + (Math.random() * this.radius / 2 - this.radius / 4) * .3;
                this.timer = 0;
            }

            this.timer += timeScale;
            return;
        }

        // move based on velocity
        this.x += this.vx * timeScale;
        this.y += this.vy * timeScale;

        // bound to the canvas borders
        if(this.x + this.radius > sim_canvas.width){
            this.vx = -Math.abs(this.vx);
        }else if(this.x - this.radius < 0){
            this.vx = Math.abs(this.vx);
        }

        if(this.y + this.radius > sim_canvas.height){
            this.vy = -Math.abs(this.vy);
        }else if(this.y - this.radius < 0){
            this.vy = Math.abs(this.vy);
        }

        // change velocities randomly, smoothly and bound
        this.vx += (Math.random() * 2 - 1) / 3 * timeScale;
        this.vy += (Math.random() * 2 - 1) / 3 * timeScale;

        this.vx = Math.max(-10, Math.min(10, this.vx));
        this.vy = Math.max(-10, Math.min(10, this.vy));
    }

    // handle collisions with other dot objects
    handleCollisions(other){
        // get distance in both axes
        let dx = this.x - other.x;
        let dy = this.y - other.y;
        let size = this.radius + other.radius;

        if(dx * dx + dy * dy >= size * size) return;

        // get normalized vectors & overlap to move dots away
        let distance = Math.sqrt(dx * dx + dy * dy);
        let nx, ny;

        if(distance === 0){
            nx = 1;
            ny = 0;
        }else{
            nx = dx / distance;
            ny = dy / distance;
        }

        let overlap = size - distance;

        this.x += nx * overlap / 2;
        other.x -= nx * overlap / 2;

        this.y += ny * overlap / 2;
        other.y -= ny * overlap / 2;

        // get the new velocities
        let vel_x = this.vx;
        let vel_y = this.vy;
        this.vx = other.vx;
        this.vy = other.vy;
        other.vx = vel_x;
        other.vy = vel_y;

        // pass infection
        if((this.status === 'susceptible' && other.status === 'infected') || (this.status === 'infected' && other.status === 'susceptible') && Math.random() > k){
            this.status = 'infected';
            other.status = 'infected';
        }
    }

    // handle status changes for dots
    handleStatus(timeScale){
        if(moving_sim){
            for(let i = 0; i < dots.length; i++){
                if(dots[i] != this){
                    this.handleCollisions(dots[i]);
                }
            }

            if(this.status === 'susceptible'){
                this.color = 'green';
            }else if(this.status === 'infected'){
                this.color = 'red';
                if(Math.random() < 1 - Math.pow(1 - b * 0.01, timeScale)){
                    this.status = 'recovered';
                }
            }else if(this.status === 'recovered'){
                this.color = 'blue';
            }
        }else{
            let spreadTime = timeScale / 100;

            if(this.status === 'infected' && this.color === 'red'){
                const row = Math.floor(this.id / num);
                const col = this.id % num;

                const neighbors = [
                    row > 0 ? this.id - num : -1,
                    row < num - 1 ? this.id + num : -1,
                    col > 0 ? this.id - 1 : -1,
                    col < num - 1 ? this.id + 1 : -1
                ].filter(id => id !== -1);

                for(const id of neighbors){
                    if(dots[id].status === 'susceptible' && Math.random() < 1 - Math.pow(1 - k, spreadTime)){
                        dots[id].status = 'infected';
                    }
                }

                if(Math.random() < 1 - Math.pow(1 - b, spreadTime)){
                    this.status = 'recovered';
                }
            }

            if(this.status === 'susceptible'){
                this.color = 'green';
            }else if(this.status === 'infected'){
                this.color = 'red';
            }else if(this.status === 'recovered'){
                this.color = 'blue';
            }
        }
    }

    // actually update the object
    update(dt){
        if(this.status === 'hidden') return;

        const timeScale = dt / (1000 / 60);
        this.handleMovement(timeScale);
        this.handleStatus(timeScale);
    }

    // draw the object on the canvas
    draw(ctx){
        if(this.status === 'hidden') return;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

// create dots for use in simulation
let dots = [];
let count = 400;
let num = Math.floor(Math.sqrt(count));

function createDots(){
    for(let i = 0; i < count; i++){
        if(moving_sim){
            let x = Math.random() * (sim_canvas.width - 100) + 50;
            let y = Math.random() * (sim_canvas.height - 100) + 50;
            let vx = Math.random() * 10 - 5;
            let vy = Math.random() * 10 - 5;

            let status = 'susceptible';
            if(Math.random() > n){
                status = 'infected';
            }

            dots.push(new Dot(i, x, y, vx, vy, status));
        }else{
            let spacing = sim_canvas.width / num;

            let x = (i % num) * spacing + spacing / 2;
            let y = Math.floor(i / num) * spacing + spacing / 2;

            let status = 'susceptible';
            if(Math.random() > n){
                status = 'infected';
            }else if(Math.random() > .85){
                status = 'hidden';
            };

            dots.push(new Dot(i, x, y, 0, 0, status));
        }
    }
}
createDots();

// animate the simulation
let lastTime = 0;
function animate(timeStamp = 0){
    // deltaTime for normalization across refresh rates
    const deltaTime = timeStamp - lastTime;
    lastTime = timeStamp;

    // draw & update loop
    ctx.clearRect(0, 0, sim_canvas.width, sim_canvas.height);

    for(let i = 0; i < dots.length; i++){
        dots[i].update(deltaTime);
        dots[i].draw(ctx);
    }

    if(running){
        requestAnimationFrame(animate);
    }
}
animate(0);