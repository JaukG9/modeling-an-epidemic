const sliders = document.querySelectorAll('input[type="range"]');

sliders.forEach((slider) => {
  	slider.addEventListener('input', (event) => {
    	const val = event.target.closest('.control-slider').querySelector('.val');
    	val.textContent = event.target.value;

    	dt = Number(dt_slider.value);
    	k = Number(k_slider.value);
    	b = Number(b_slider.value);
    	n = Number(n_slider.value);

    	run_simulation();
  	})
});

const dt_slider = document.getElementById("dt_slider");
const k_slider = document.getElementById("k_slider");
const b_slider = document.getElementById("b_slider");
const n_slider = document.getElementById("n_slider");

let dt = Number(dt_slider.value);
let k = Number(k_slider.value);
let b = Number(b_slider.value);
let n = Number(n_slider.value);

let time = [];
let susceptible = [];
let infected = [];
let recovered = [];

function run_simulation(){
  	time = [0];
  	susceptible = [n];
  	infected = [1 - n];
  	recovered = [0];

  	for(let i = 1; i < 50 / dt; i++){
    	time.push(dt * i);

    	s_prime = -1 * k * infected[i - 1] * susceptible[i - 1];
    	i_prime = k * infected[i - 1] * susceptible[i - 1] - b * infected[i - 1];
    	r_prime = b * infected[i - 1];

    	susceptible.push(susceptible[i - 1] + s_prime * dt);
    	infected.push(infected[i - 1] + i_prime * dt);
    	recovered.push(recovered[i - 1] + r_prime * dt);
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
      	}
    	]
  	}
});

function draw_graph(){
  	model.data.labels = time;
  	model.data.datasets[0].data = susceptible;
  	model.data.datasets[1].data = infected;
  	model.data.datasets[2].data = recovered;

  	model.update();
}

run_simulation();