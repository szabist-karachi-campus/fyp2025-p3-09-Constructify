import ReactECharts from "echarts-for-react";
import { getFromLocalStorage } from "../../../../../helpers/localStorageFile";

const CompnayHome = () => {
  const doughnutChartOptions = (title, data) => ({
    title: {
      text: title,
      left: "center",
      top: "5%",
    },
    tooltip: {
      trigger: "item",
    },
    legend: {
      orient: "horizontal",
      bottom: "5%",
    },
    series: [
      {
        name: "Data",
        type: "pie",
        radius: ["50%", "70%"],
        avoidLabelOverlap: false,
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: "16",
            fontWeight: "bold",
          },
        },
        labelLine: {
          show: false,
        },
        data: data,
      },
    ],
  });

  const lineChartOptions = {
    tooltip: {
      trigger: "axis",
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      axisLine: {
        show: false,
      },
    },
    yAxis: {
      type: "value",
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      splitLine: {
        show: false,
      },
    },
    series: [
      {
        name: "Series 1",
        type: "line",
        smooth: true,
        data: [120, 132, 101, 134, 90, 230, 210],
        lineStyle: {
          width: 3,
        },
        areaStyle: {
          color: "rgba(135, 206, 235, 0.2)",
        },
      },
      {
        name: "Series 2",
        type: "line",
        smooth: true,
        data: [220, 182, 191, 234, 290, 330, 310],
        lineStyle: {
          width: 3,
        },
        areaStyle: {
          color: "rgba(255, 99, 132, 0.2)",
        },
      },
    ],
  };

  return (
    <div className="bg-teal-50 p-4 h-full w-full flex flex-col space-y-4">
        <div className="flex flex-col w-full">
            <h2 className="font-extrabold truncate">Hello {getFromLocalStorage('name')}</h2>
            <small className="">Welcome to {getFromLocalStorage('role')}&apos;s Dashboard.</small>
        </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <ReactECharts
            option={doughnutChartOptions("Chart 1", [
              { value: 1048, name: "Category A" },
              { value: 735, name: "Category B" },
              { value: 580, name: "Category C" },
            ])}
            style={{ height: "300px" }}
          />
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <ReactECharts
            option={doughnutChartOptions("Chart 2", [
              { value: 400, name: "Group X" },
              { value: 300, name: "Group Y" },
              { value: 300, name: "Group Z" },
            ])}
            style={{ height: "300px" }}
          />
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <ReactECharts
            option={doughnutChartOptions("Chart 3", [
              { value: 800, name: "Option 1" },
              { value: 600, name: "Option 2" },
              { value: 400, name: "Option 3" },
            ])}
            style={{ height: "300px" }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <h3 className="font-bold mb-2">Tasks</h3>
          <ul className="list-disc ml-5 space-y-2">
            <li>Task 1: Complete</li>
            <li>Task 2: In Progress</li>
            <li>Task 3: Pending</li>
            <li>Task 4: Review</li>
          </ul>
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <h3 className="font-bold mb-2">Notifications</h3>
          <ul className="list-disc ml-5 space-y-2">
            <li>New message received</li>
            <li>Server update completed</li>
            <li>Report generated</li>
            <li>Meeting scheduled</li>
          </ul>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg drop-shadow-md">
        <ReactECharts option={lineChartOptions} style={{ height: "400px" }} />
      </div>
    </div>
  );
};

export default CompnayHome;