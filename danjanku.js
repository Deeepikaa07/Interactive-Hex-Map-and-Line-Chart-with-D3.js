// Modern approach using async/await and ES6+ features
async function initializeVisualization() {
    try {
      // Fetch data using modern fetch API with await
      const response = await fetch('finance.csv');
      const csvData = await response.text();
      const rawData = d3.csvParse(csvData);
      
      // Process data using map instead of forEach
      const processedData = rawData.map(item => ({
        state: item.State,
        year: parseInt(item.Year),
        metrics: {
          revenue: parseFloat(item["Totals.Revenue"]),
          expenditure: parseFloat(item["Totals.Expenditure"]),
          debt: parseFloat(item["Totals. Debt at end of fiscal year"]),
          transportation: parseFloat(item["Details.Transportation.Highways.Highways Total Expenditure"]),
          otherTaxes: parseFloat(item["Details.Other taxes"])
        }
      }));
      
      // Configuration object for visualization settings
      const config = {
        dimensions: { width: 600, height: 500 },
        hexagon: { radius: 25 },
        currentState: {
          selectedMetric: "revenue",
          selectedYear: 1992,
          useGlobalScale: false,
          selectedStates: []
        },
        transitionDuration: 500
      };
      
      // Create visualization manager
      const visualizer = new StateFinanceVisualizer(processedData, config);
      visualizer.initialize();
      visualizer.setupEventListeners();
    } catch (error) {
      console.error("Failed to load or process data:", error);
    }
  }
  
  class StateFinanceVisualizer {
    constructor(data, config) {
      this.data = data;
      this.config = config;
      this.animations = {
        isPlaying: false,
        interval: null
      };
      
      // Calculate derived constants
      const { radius } = this.config.hexagon;
      this.hexWidth = Math.sqrt(6) * radius;
      this.hexHeight = 2 * radius;
    }
    
    initialize() {
      this.createHexMap();
      this.createLineChart();
      this.renderVisualizations();
    }
    
    createHexMap() {
      const { width, height } = this.config.dimensions;
      this.hexMapSvg = d3.select("#hex-map")
        .append("svg")
        .attr("width", width)
        .attr("height", height);
    }
    
    createLineChart() {
      const { width, height } = this.config.dimensions;
      this.lineChartSvg = d3.select("#line-chart")
        .append("svg")
        .attr("width", width)
        .attr("height", height);
        
      // Set up scales
      this.xScale = d3.scaleLinear()
        .domain([1992, 2019])
        .range([50, width - 50]);
        
      this.yScale = d3.scaleLinear()
        .range([height - 50, 50]);
    }
    
    renderVisualizations() {
      this.renderHexMap();
      this.renderLineChart();
    }
    
    renderHexMap() {
      const { selectedMetric, selectedYear, useGlobalScale } = this.config.currentState;
      const { radius } = this.config.hexagon;
      
      // Filter data for current year
      const yearData = this.data.filter(d => d.year === selectedYear);
      
      // Create color scale
      const domainValues = useGlobalScale 
        ? this.data.map(d => d.metrics[selectedMetric])
        : yearData.map(d => d.metrics[selectedMetric]);
        
      const colorScale = d3.scaleSequential(d3.interpolateBlues)
        .domain([d3.min(domainValues), d3.max(domainValues)]);
      
      // Hexagon generator function
      const generateHexPoints = (centerX, centerY) => {
        return Array.from({ length: 6 }, (_, i) => {
          const angle = (i * Math.PI / 3);
          return [
            centerX + radius * Math.cos(angle),
            centerY + radius * Math.sin(angle)
          ].join(",");
        }).join(" ");
      };
      
      // Data join pattern with enter/update/exit
      const hexagons = this.hexMapSvg.selectAll("polygon")
        .data(yearData, d => d.state);
      
      // Enter selection
      hexagons.enter()
        .append("polygon")
        .attr("points", (d, i) => {
          const col = i % 10;
          const row = Math.floor(i / 10);
          const centerX = col * this.hexWidth + (radius * (col % 2 ? 1 : 0.5));
          const centerY = row * this.hexHeight + 50;
          return generateHexPoints(centerX, centerY);
        })
        .attr("stroke", "#000")
        .attr("fill", d => colorScale(d.metrics[selectedMetric]))
        .on("click", (event, d) => {
          this.config.currentState.selectedStates = [d.state];
          this.renderLineChart();
        })
        .merge(hexagons) // Update selection
        .transition()
        .duration(this.config.transitionDuration)
        .attr("fill", d => colorScale(d.metrics[selectedMetric]));
      
      // Exit selection
      hexagons.exit()
        .transition()
        .duration(this.config.transitionDuration)
        .remove();
    }
    
    renderLineChart() {
      const { selectedMetric, selectedStates } = this.config.currentState;
      
      if (!selectedStates.length) return;
      
      // Filter data for selected states
      const stateData = this.data.filter(d => selectedStates.includes(d.state));
      
      // Group data by state
      const stateGroups = d3.group(stateData, d => d.state);
      
      // Update y-scale domain
      const allValues = stateData.map(d => d.metrics[selectedMetric]);
      this.yScale.domain([0, d3.max(allValues)]);
      
      // Line generator
      const lineGenerator = d3.line()
        .x(d => this.xScale(d.year))
        .y(d => this.yScale(d.metrics[selectedMetric]));
      
      // Draw lines
      const lines = this.lineChartSvg.selectAll(".line")
        .data(Array.from(stateGroups.entries()), d => d[0]);
      
      lines.enter()
        .append("path")
        .attr("class", "line")
        .attr("fill", "none")
        .attr("stroke", "steelblue")
        .attr("d", d => lineGenerator(d[1]))
        .merge(lines)
        .transition()
        .duration(this.config.transitionDuration)
        .attr("d", d => lineGenerator(d[1]));
      
      lines.exit()
        .transition()
        .duration(this.config.transitionDuration)
        .remove();
    }
    
    setupEventListeners() {
      // Metric selector change
      d3.select("#attribute").on("change", event => {
        this.config.currentState.selectedMetric = event.target.value;
        this.renderVisualizations();
      });
      
      // Scale toggle change
      d3.select("#scale-toggle").on("change", event => {
        this.config.currentState.useGlobalScale = event.target.checked;
        this.renderHexMap();
      });
      
      // Year slider input
      d3.select("#year").on("input", event => {
        this.config.currentState.selectedYear = parseInt(event.target.value);
        d3.select("#year-display").text(this.config.currentState.selectedYear);
        this.renderHexMap();
      });
      
      // Play/pause button
      d3.select("#play-button").on("click", event => {
        if (this.animations.isPlaying) {
          clearInterval(this.animations.interval);
          event.target.textContent = "Play";
        } else {
          this.animations.interval = setInterval(() => {
            const { selectedYear } = this.config.currentState;
            if (selectedYear >= 2019) {
              clearInterval(this.animations.interval);
              this.animations.isPlaying = false;
              event.target.textContent = "Play";
              return;
            }
            
            const newYear = Math.min(2019, selectedYear + 1);
            this.config.currentState.selectedYear = newYear;
            
            d3.select("#year").property("value", newYear);
            d3.select("#year-display").text(newYear);
            this.renderHexMap();
          }, 500);
          
          event.target.textContent = "Pause";
        }
        
        this.animations.isPlaying = !this.animations.isPlaying;
      });
    }
  }
  
  // Initialize when page loads
  document.addEventListener('DOMContentLoaded', initializeVisualization);