// Loading dataset and initializing
d3.csv("finance.csv").then(data => {
    // Converting data types with column names
    data.forEach(d => {
        d.year = +d.Year;
        d.revenue = +d["Totals.Revenue"];
        d.expenditure = +d["Totals.Expenditure"];
        d.debt = +d["Totals. Debt at end of fiscal year"];
        d.road = +d["Details.Transportation.Highways.Highways Total Expenditure"]
        d.Otax = +d["Details.Other taxes"]
        d.state = d.State;
    });

    const attributes = ["revenue", "expenditure", "debt", "road", "Otax"];
    let sltdattr = "revenue";
    let sltdyr = 1992;
    let sltdallyrs = false;
    let sltdstates = [];

    // Creating Hex 
    const w = 600, h = 500;
    const svghex = d3.select("#hex-map").append("svg")
        .attr("width", w)
        .attr("height", h);

    function updateHexMap() {
        const hexrad = 25; // size of hexagons
        const hexw = Math.sqrt(6) * hexrad; // H-distance between hexagons
        const hexh = 2 * hexrad * 1; // V-distance (factoring in overlap)
    
        const flterddata = data.filter(d => d.year === sltdyr);
        const clrscale = d3.scaleSequential(d3.interpolateBlues)
            .domain(sltdallyrs ? 
                [d3.min(data, d => d[sltdattr]), d3.max(data, d => d[sltdattr])] : 
                [d3.min(flterddata, d => d[sltdattr]), d3.max(flterddata, d => d[sltdattr])]
            );
    
        function hexagonPoints(cx, cy, r) {
            return [
                [cx + r * Math.cos(0), cy + r * Math.sin(0)],
                [cx + r * Math.cos(Math.PI / 3), cy + r * Math.sin(Math.PI / 3)],
                [cx + r * Math.cos(2 * Math.PI / 3), cy + r * Math.sin(2 * Math.PI / 3)],
                [cx + r * Math.cos(Math.PI), cy + r * Math.sin(Math.PI)],
                [cx + r * Math.cos(4 * Math.PI / 3), cy + r * Math.sin(4 * Math.PI / 3)],
                [cx + r * Math.cos(5 * Math.PI / 3), cy + r * Math.sin(5 * Math.PI / 3)]
            ].map(d => d.join(",")).join(" ");
        }
    
        const states = svghex.selectAll("polygon").data(flterddata, d => d.state);
    
        states.enter()
            .append("polygon")
            .attr("points", (d, i) => {
                const cx = (i % 10) * hexw + (hexrad * (i % 2 ? 1 : 0.5));
                const cy = Math.floor(i / 10) * hexh + 50;
                return hexagonPoints(cx, cy, hexrad);
            })
            .attr("stroke", "#000")
            .attr("fill", d => clrscale(d[sltdattr]))
            .on("click", function (event, d) {
                sltdstates = [d.state];
                updateLineChart();
            })
            .merge(states)
            .transition().duration(500)
            .attr("fill", d => clrscale(d[sltdattr]));
    
        states.exit().transition().duration(500).remove();
    }
    
        

    // Creating Line Chart
    const svglne = d3.select("#line-chart").append("svg")
        .attr("width", w)
        .attr("height", h);

    const xaxis = d3.scaleLinear().domain([1992, 2019]).range([50, w - 50]);
    const yaxis = d3.scaleLinear().range([h - 50, 50]);

    function updateLineChart() {
        const selectedData = data.filter(d => sltdstates.includes(d.state));

        yaxis.domain([0, d3.max(selectedData, d => d[sltdattr])]);

        const lines = svglne.selectAll(".line").data(selectedData, d => d.state);

        lines.enter()
            .append("path")
            .attr("class", "line")
            .attr("fill", "none")
            .attr("stroke", "steelblue")
            .attr("d", d => d3.line()
                .x(d => xaxis(d.year))
                .y(d => yaxis(d[sltdattr]))
                (selectedData))
            .merge(lines)
            .transition().duration(500)
            .attr("d", d => d3.line()
                .x(d => xaxis(d.year))
                .y(d => yaxis(d[sltdattr]))
                (selectedData));

        lines.exit().transition().duration(500).remove();
    }

    // Controling Panel Event Listener
    d3.select("#attribute").on("change", function () {
        sltdattr = this.value;
        updateHexMap();
        updateLineChart();
    });

    d3.select("#scale-toggle").on("change", function () {
        sltdallyrs = this.checked;
        updateHexMap();
    });

    d3.select("#year").on("input", function () {
        sltdyr = +this.value;
        d3.select("#year-display").text(sltdyr);
        updateHexMap();
    });

    let playing = false;
    let interval;

    d3.select("#play-button").on("click", function () {
        if (playing) {
            clearInterval(interval);
            this.txtcontnt = "Play";
        } else {
            interval = setInterval(() => {
                if (sltdyr >= 2019) clearInterval(interval);
                sltdyr = Math.min(2019, sltdyr + 1);
                d3.select("#year").property("value", sltdyr);
                d3.select("#year-display").text(sltdyr);
                updateHexMap();
            }, 500);
            this.txtcontnt = "Pause";
        }
        playing = !playing;
    });

    updateHexMap();
});