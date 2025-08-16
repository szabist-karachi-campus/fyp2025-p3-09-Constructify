import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { getFromLocalStorage } from "../../../../../helpers/localStorageFile";
import { getDashboardStats } from '../../../../../api/adminAPIs';

const AdminHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await getDashboardStats();
        setStats(response.stats);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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
        name: "Applications",
        type: "line",
        smooth: true,
        data: stats?.charts.weeklyApplications.map(day => day.count) || [0, 0, 0, 0, 0, 0, 0],
        lineStyle: {
          width: 3,
        },
        areaStyle: {
          color: "rgba(135, 206, 235, 0.2)",
        },
      },
    ],
  };

  if (loading) {
    return (
      <div className="bg-teal-50 p-4 h-full w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-teal-50 p-4 h-full w-full flex items-center justify-center">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="bg-teal-50 p-4 h-full w-full flex flex-col space-y-4">
      <div className="flex flex-col w-full">
        <h2 className="font-extrabold truncate">Hello {getFromLocalStorage('name')}</h2>
        <small className="">Welcome to {getFromLocalStorage('role')}&apos;s Dashboard.</small>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <h3 className="text-gray-500 text-sm">Total Companies</h3>
          <p className="text-2xl font-bold">{stats?.counts.companies || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <h3 className="text-gray-500 text-sm">Active Projects</h3>
          <p className="text-2xl font-bold">{stats?.counts.activeProjects || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <h3 className="text-gray-500 text-sm">Total Jobs</h3>
          <p className="text-2xl font-bold">{stats?.counts.jobs || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <h3 className="text-gray-500 text-sm">Pending Applications</h3>
          <p className="text-2xl font-bold">{stats?.counts.pendingApplications || 0}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <ReactECharts
            option={doughnutChartOptions("Applications by Status", 
            stats?.charts.applicationsByStatus.map(item => ({
              value: item.count,
              name: item._id
                ? item._id.charAt(0).toUpperCase() + item._id.slice(1)
                : "Unknown"
            }))
            )}
            style={{ height: "300px" }}
          />
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <ReactECharts
            option={doughnutChartOptions("Jobs by Type", 
            stats?.charts.jobsByType.map(item => ({
              value: item.count,
              name: item._id
                ? item._id.charAt(0).toUpperCase() + item._id.slice(1)
                : "Unknown"
            }))
            )}
            style={{ height: "300px" }}
          />
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <ReactECharts
            option={doughnutChartOptions("Projects by Status", 
             stats?.charts.projectsByStatus.map(item => ({
                value: item.count,
                name: item._id
                  ? item._id.charAt(0).toUpperCase() + item._id.slice(1).replace('_', ' ')
                  : "Unknown"
              }))
            )}
            style={{ height: "300px" }}
          />
        </div>
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <h3 className="font-bold mb-2">Recent Jobs</h3>
          <ul className="space-y-2">
            {stats?.recent.jobs.map((job, index) => (
              <li key={index} className="p-2 hover:bg-gray-50 rounded">
                <div className="flex justify-between">
                  <span className="font-medium">{job.name}</span>
                  <span className="text-sm text-gray-500">{job.company?.name}</span>
                </div>
                <div className="text-sm text-gray-500">{job.project?.name}</div>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white p-4 rounded-lg drop-shadow-md">
          <h3 className="font-bold mb-2">Recent Applications</h3>
          <ul className="space-y-2">
            {stats?.recent.applications.map((app, index) => (
              <li key={index} className="p-2 hover:bg-gray-50 rounded">
                <div className="flex justify-between">
                  <span className="font-medium">{app.job?.name}</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    app.status === 'approved' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {app.status}
                  </span>
                </div>
                <div className="text-sm text-gray-500">{app.user?.name}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Weekly Applications Chart */}
      <div className="bg-white p-4 rounded-lg drop-shadow-md">
        <ReactECharts option={lineChartOptions} style={{ height: "400px" }} />
      </div>
    </div>
  );
};

export default AdminHome;