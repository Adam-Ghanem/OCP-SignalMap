# OCP SignalMap

A browser-based tool for visualizing and analyzing mobile network coverage measurements.

## Features

- CSV import and validation
- Interactive coverage mapping
- Signal quality statistics and filters
- Report and image export

## Running the application

Open the published web application or serve `index.html` using a local HTTP server. CSV processing runs in the browser; do not upload confidential network measurements to a publicly hosted application without authorization and a data-handling review.

## Working with the map

The map opens in Streets view. To try a fictional survey, open **Import help** and choose **Try 72 simulated 4G points**. The sample illustrates measurements around Khouribga and does not describe a real operator or tower. Review the CSV validation dialog before importing.

Under **Analysis**, expand **Measurement distribution** to view a histogram and the median of the selected metric. **Network & 3D** contains the RF simulator. Its map overlay is opt-in so predictions stay separate from measurements.

## Technologies

JavaScript, Leaflet, Leaflet.heat, Papa Parse, html2canvas and jsPDF.

## Developer

Designed and developed by Adam Ghanem.

*Independent educational project. Not an official OCP service or publication.*
