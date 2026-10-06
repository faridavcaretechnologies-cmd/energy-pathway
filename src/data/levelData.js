// Extracted from the MPSEC scenario explorer artifact.
export const LEVEL_DATA = {
  pkm: {
    title: "Passenger km per person",
    unit: "km / person / year",
    dec: 0,
    lever: 34,
    src: "XII.a-ND,KS §2.1",
    L: [
      [4839, 5754, 8331, 12756, 15138, 16451, 17131],
      [4839, 5754, 8212, 12086, 13982, 14954, 15432],
      [4839, 5765, 8060, 11303, 12707, 13362, 13669],
      [4839, 5776, 7844, 10376, 11284, 11675, 11842]
    ]
  },
  ptot: {
    title: "Total passenger transport demand",
    unit: "billion passenger-km / year",
    dec: 0,
    lever: 34,
    src: "XII.a-ND,KS §2.2",
    L: [
      [409, 510, 769, 1238, 1532, 1736, 1885],
      [409, 510, 758, 1173, 1415, 1578, 1698],
      [409, 511, 744, 1097, 1286, 1410, 1504],
      [409, 512, 724, 1007, 1142, 1232, 1303]
    ]
  },
  solar: {
    title: "Utility solar PV capacity",
    unit: "GW",
    dec: 1,
    lever: 13,
    src: "IV.a-VM, cumulative capacity",
    L: [
      [2.46, 4.52, 4.35, 8.36, 12.94, 20.03, 31],
      [2.46, 4.52, 9.36, 25.51, 34.3, 46.11, 62],
      [2.46, 4.52, 7.04, 15.51, 29.95, 57.83, 111.64],
      [2.46, 4.52, 9.41, 25.75, 59.58, 137.86, 223.28]
    ]
  },
  rooftop: {
    title: "Distributed solar PV capacity",
    unit: "GW",
    dec: 1,
    lever: 18,
    src: "IV.e-VM, cumulative capacity (residential + non-residential)",
    L: [
      [0, 1.38, 1.85, 2.88, 4.18, 6.06, 8.8],
      [0, 1.38, 1.99, 3.01, 4.45, 6.58, 9.72],
      [0, 1.38, 2.09, 3.89, 6.53, 10.97, 18.42],
      [0, 1.38, 2.38, 5.4, 10.06, 16.77, 35]
    ]
  },
  onwind: {
    title: "Onshore wind capacity",
    unit: "GW",
    dec: 1,
    lever: 15,
    src: "IV.c.1-VM, cumulative capacity",
    L: [
      [2.52, 3.2, 2.85, 3.12, 3.37, 3.63, 3.92],
      [2.52, 3.2, 4.82, 7.84, 7.84, 7.84, 7.84],
      [2.52, 3.2, 3.71, 4.96, 6.32, 8.06, 10.27],
      [2.52, 3.2, 4.15, 6.04, 8.25, 11.27, 15.4]
    ]
  },
  nuclear: {
    title: "Nuclear capacity",
    unit: "GW",
    dec: 1,
    lever: 11,
    src: "II-ND, cumulative PHWR+FBR+LWR",
    L: [
      [0.3, 0.5, 0.7, 1.1, 1.6, 2.3, 3.4],
      [0.27, 0.49, 0.89, 1.29, 2.08, 3.36, 5.43],
      [0.3, 0.5, 0.6, 1.2, 2, 3.4, 5.8],
      [0.3, 0.5, 0.7, 1.3, 2.4, 4.2, 7.5]
    ]
  },
  lhydro: {
    title: "Large hydro capacity",
    unit: "GW",
    dec: 2,
    lever: 12,
    src: "III-ND, cumulative capacity",
    L: [
      [2.24, 2.24, 2.2, 2.15, 2.1, 2.06, 2.01],
      [2.24, 2.24, 2.24, 2.24, 2.24, 2.24, 2.24],
      [2.24, 2.24, 2.28, 2.34, 2.39, 2.44, 2.54],
      [2.24, 2.24, 2.32, 2.44, 2.54, 2.64, 2.82]
    ]
  },
  shydro: {
    title: "Small hydro capacity",
    unit: "GW",
    dec: 2,
    lever: 17,
    src: "IV.d-SD, cumulative capacity",
    L: [
      [0.1, 0.124, 0.141, 0.166, 0.187, 0.208, 0.229],
      [0.1, 0.124, 0.148, 0.178, 0.213, 0.255, 0.306],
      [0.1, 0.124, 0.202, 0.32, 0.419, 0.517, 0.615],
      [0.1, 0.124, 0.235, 0.402, 0.542, 0.681, 0.82]
    ]
  },
  gas: {
    title: "Gas power station capacity",
    unit: "GW",
    dec: 2,
    lever: 5,
    src: "I.a-KS, cumulative capacity",
    L: [
      [0.332, 0.332, 0.387, 0.45, 0.524, 0.61, 0.71],
      [0.332, 0.332, 0.377, 0.429, 0.487, 0.554, 0.629],
      [0.332, 0.332, 0.368, 0.408, 0.453, 0.502, 0.557],
      [0.332, 0.332, 0.359, 0.389, 0.421, 0.455, 0.493]
    ]
  },
  ccs: {
    title: "Coal with carbon capture (CCS)",
    unit: "GW",
    dec: 2,
    lever: 9,
    src: "I.c-KS, cumulative capacity",
    L: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0.1, 0.56],
      [0, 0, 0, 0, 0.19, 0.38, 1.11],
      [0, 0, 0, 0.46, 0.84, 1.23, 2.22]
    ]
  },
  swh: {
    title: "Solar water heater collector area",
    unit: "thousand hectares",
    dec: 1,
    lever: 19,
    src: "IV.f-PB, cumulative capacity total",
    L: [
      [0.2, 0.3, 0.4, 0.7, 1, 1.3, 1.8],
      [0.2, 0.5, 0.8, 1.3, 2.2, 3.3, 5.1],
      [0.2, 0.8, 1.2, 2.1, 3.9, 5.9, 9],
      [0.2, 1, 1.7, 3.4, 6, 9.2, 14.2]
    ]
  },
  sugar: {
    title: "Land under sugarcane for biofuels",
    unit: "thousand hectares",
    dec: 0,
    lever: 24,
    src: "V.b-PB, total land area under bioenergy",
    L: [
      [94.57, 104.1, 120.23, 138.86, 156.57, 176.54, 199.05],
      [94.57, 106.15, 119.14, 141.68, 163.69, 189.12, 218.5],
      [94.57, 110.33, 128.73, 162.22, 196.7, 238.51, 289.21],
      [94.57, 114.64, 138.97, 185.49, 235.95, 300.14, 381.79]
    ]
  },
  residue: {
    title: "Non-fodder agricultural residue",
    unit: "million tonnes / year",
    dec: 0,
    lever: 22,
    src: "V.d-PB, total non-fodder agriculture residue",
    L: [
      [45, 47, 49, 51, 54, 56, 59],
      [46, 49, 51, 56, 59, 63, 67],
      [47, 51, 54, 60, 65, 71, 77],
      [49, 53, 57, 65, 72, 80, 89]
    ]
  },
  freight: {
    title: "Total freight transport demand",
    unit: "billion tonne-km / year",
    dec: 0,
    lever: 39,
    src: "XII.b-ND §2.1",
    L: [
      [145, 171, 268, 526, 803, 1094, 1361],
      [145, 171, 267, 516, 774, 1035, 1268],
      [145, 171, 265, 503, 738, 967, 1164],
      [145, 171, 263, 486, 696, 889, 1050]
    ]
  },
  cement: {
    title: "Energy use per tonne of cement",
    unit: "TWh per million tonnes",
    dec: 2,
    lever: 46,
    src: "XI-KS, large industry SEC, cement",
    L: [
      [0.83, 0.82, 0.81, 0.8, 0.79, 0.78, 0.77],
      [0.83, 0.81, 0.8, 0.77, 0.75, 0.73, 0.71],
      [0.83, 0.8, 0.78, 0.74, 0.71, 0.68, 0.66],
      [0.83, 0.8, 0.77, 0.72, 0.69, 0.65, 0.62]
    ]
  },
  fert: {
    title: "Energy use per tonne of fertiliser",
    unit: "TWh per million tonnes",
    dec: 2,
    lever: 46,
    src: "XI-KS, large industry SEC, fertiliser",
    L: [
      [6.85, 6.82, 6.8, 6.76, 6.72, 6.69, 6.66],
      [6.85, 6.72, 6.59, 6.4, 6.24, 6.09, 5.94],
      [6.85, 6.7, 6.55, 6.33, 6.16, 5.99, 5.82],
      [6.85, 6.68, 6.52, 6.28, 6.08, 5.9, 5.71]
    ]
  },
  refin: {
    title: "Energy use per tonne of refinery output",
    unit: "TWh per million tonnes",
    dec: 2,
    lever: 46,
    src: "XI-KS, large industry SEC, refinery",
    L: [
      [1.11, 1.1, 1.09, 1.07, 1.05, 1.03, 1.02],
      [1.11, 1.09, 1.07, 1.04, 1.02, 0.99, 0.97],
      [1.11, 1.08, 1.06, 1.02, 0.98, 0.95, 0.92],
      [1.11, 1.07, 1.02, 0.96, 0.92, 0.87, 0.83]
    ]
  },
  tractors: {
    title: "Number of tractors",
    unit: "lakh tractors",
    dec: 1,
    lever: 51,
    src: "XIV-Evelin, number of tractors",
    L: [
      [13.31, 16.18, 19.66, 26.35, 26.35, 26.35, 26.35],
      [13.31, 17.44, 22.86, 34.31, 34.31, 34.31, 34.31],
      [13.31, 17.77, 23.73, 36.63, 36.63, 36.63, 36.63],
      [13.31, 18.1, 24.63, 24.63, 24.63, 24.63, 24.63]
    ]
  },
  tdiesel: {
    title: "Diesel demand for tractors",
    unit: "TWh / year",
    dec: 1,
    lever: 51,
    src: "XIV-Evelin, diesel demand for tractors",
    L: [
      [17.5, 20.9, 25.3, 33, 31.6, 31.6, 31.6],
      [17.5, 22.5, 29.4, 43, 41.2, 41.2, 41.2],
      [17.5, 23, 30.5, 45.9, 43.9, 43.9, 43.9],
      [17.5, 23.4, 31.7, 30.8, 29.5, 29.5, 29.5]
    ]
  },
  wte: {
    title: "Waste-to-electricity capacity",
    unit: "MW",
    dec: 0,
    lever: 26,
    src: "VI-KS, MSW-based waste-to-electricity capacity",
    L: [
      [20.3, 48.1, 67.9, 113.9, 175.2, 269.6, 414.9],
      [20.3, 48.1, 78.4, 163.3, 300.9, 554.4, 1021.4],
      [20.3, 48.1, 362.5, 834, 1226.9, 1619.9, 2012.8],
      [20.3, 48.1, 443, 1035.3, 1528.8, 2022.4, 2516]
    ]
  },
  storage: {
    title: "Energy storage capacity",
    unit: "GW",
    dec: 1,
    lever: 56,
    src: "VII.C-KS, cumulative storage, overall",
    L: [
      [0, 0, 3.6, 6.3, 11, 19.2, 33.4],
      [0, 0, 4.9, 10.1, 18.4, 33.5, 60.9],
      [0, 0, 5.1, 9.5, 17.7, 32.1, 58.4],
      [0, 0, 5.4, 10.2, 19.4, 36.8, 70.1]
    ]
  },
  tdloss: {
    title: "Transmission and distribution losses",
    unit: "% (technical + commercial)",
    dec: 1,
    lever: 55,
    src: "VII.b-KS, T&D technical and commercial losses",
    L: [
      [21.36, 22.76, 22.32, 21.66, 21.1, 20.55, 20],
      [21.36, 22.76, 21.52, 19.66, 18.1, 16.55, 15],
      [21.36, 22.76, 20.72, 17.66, 15.1, 12.55, 10],
      [21.36, 22.76, 19.92, 15.66, 12.1, 8.55, 5]
    ]
  },
  peak: {
    title: "Peak electricity demand",
    unit: "GW",
    dec: 1,
    static: true,
    src: "VII.b-KS, peak electricity supplied",
    S: {
      "Peak demand": [17.3, 23.9, 30.9, 45.3, 63, 83.1, 104.5]
    },
    colors: ["#0284C7"]
  },
  trade: {
    title: "Electricity imports and exports",
    unit: "TWh / year",
    dec: 1,
    static: true,
    src: "VII.a-KS (same in every scenario)",
    S: {
      Imports: [29.3, 32.3, 32.3, 32.3, 32.3, 27.1, 27.1],
      Exports: [6.9, 8.96, 8.96, 8.06, 8.06, 6.33, 6.33]
    },
    colors: ["#DC2626", "#16A34A"]
  },
  fossil: {
    title: "Fossil fuel imports",
    unit: "TWh / year",
    dec: 0,
    static: true,
    src: "XVII.b, import demand",
    S: {
      Coal: [389.4, 411.2, 485.4, 686.9, 938.5, 1191.1, 1414.6],
      "Oil and petroleum": [205.9, 242, 308.6, 419.4, 463.5, 468.4, 450.3],
      Gas: [49.3, 53.8, 61, 73.2, 85.5, 98.4, 109.9]
    },
    colors: ["#3F4A52", "#9A6B3F", "#7FA2C4"]
  },
  biogas: {
    title: "Biogas production",
    unit: "TWh / year",
    dec: 1,
    lever: null,
    src: "V.d-PB, trajectory for biogas projections (not linked to a dashboard lever)",
    L: [
      [0.12, 0.2, 0.5, 1.4, 3.4, 8.1, 19.2],
      [0.12, 0.2, 0.5, 1.5, 3.8, 9.5, 23.6],
      [0.12, 0.2, 0.5, 1.7, 4.3, 11.2, 29.2],
      [0.12, 0.2, 0.6, 1.8, 4.9, 13.3, 35.8]
    ]
  }
};
export const TRANSPORT = {
  years: [2021, 2025, 2029, 2035, 2040, 2045, 2050],
  pkm: {
    "Level 1": [4839.32, 5753.545, 8331.257, 12755.654, 15138.137, 16451.101, 17131.216],
    "Level 2": [4839.32, 5753.545, 8212.084, 12085.931, 13982.026, 14953.824, 15431.727],
    "Level 3": [4839.32, 5764.827, 8060.41, 11302.87, 12707.34, 13361.782, 13668.62],
    "Level 4": [4839.32, 5776.108, 7843.732, 10375.56, 11284.434, 11674.975, 11841.896]
  },
  total: {
    "Level 1": [409, 510, 769, 1238, 1532, 1736, 1885],
    "Level 2": [409, 510, 758, 1173, 1415, 1578, 1698],
    "Level 3": [409, 511, 744, 1097, 1286, 1410, 1504],
    "Level 4": [409, 512, 724, 1007, 1142, 1232, 1303]
  },
  modal: {
    Road: [0.872, 0.865, 0.855, 0.844, 0.831, 0.817, 0.8],
    Rail: [0.113, 0.118, 0.124, 0.13, 0.136, 0.143, 0.15],
    Water: [0, 0, 0, 0, 0, 0, 0],
    Air: [0.015, 0.017, 0.022, 0.027, 0.033, 0.04, 0.05]
  },
  pp: {
    pub2021: 0.6,
    pri2021: 0.4,
    public: [0.4, 0.58, 0.6, 0.7],
    private: [0.6, 0.42, 0.4, 0.3]
  }
};
