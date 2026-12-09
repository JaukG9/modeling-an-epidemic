const sliders = document.querySelectorAll('input[type="range"]');
const checkboxes = document.querySelectorAll(".activate-processes input[type='checkbox']");

const dt_slider = document.getElementById("dt_slider");
const k_slider = document.getElementById("k_slider");
const b_slider = document.getElementById("b_slider");
const n_slider = document.getElementById("n_slider");
const d_slider = document.getElementById("d_slider");
const r_slider = document.getElementById("r_slider");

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

const ctx = document.getElementById("model");
const model = new Chart(ctx, {
  	type: "line",
  	data: {
    	labels: time,
    	datasets: [
      	{
        	label: "Susceptible",
        	data: susceptible
      	},{
        	label: "Infected",
        	data: infected
      	},{
        	label: "Recovered",
        	data: recovered
      	},{
			label: "Dead",
			data: dead,
			hidden: !death_active
		}
    	]
  	},
	options: {
		scales: {
			x: {
				type: "linear",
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
  	})
});

checkboxes.forEach((checkbox) => {
	checkbox.addEventListener('input', (event) => {
		if(checkbox?.id === "death_active"){
			death_active = checkbox.checked;
			run_simulation();
		}else if(checkbox?.id === "reinfection_active"){
			reinfection_active = checkbox.checked;
			run_simulation();
		}
	});
});

run_simulation();