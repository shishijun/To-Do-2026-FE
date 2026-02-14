import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react'; // React Component
import 'ag-grid-community/styles/ag-grid.css'; // Core CSS
import 'ag-grid-community/styles/ag-theme-quartz.css'; // Theme (Dark)
import './App.css';

// 1. Import ModuleRegistry and the Community Module
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
// 2. Register the modules
ModuleRegistry.registerModules([AllCommunityModule]);

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  // const [tasks, setTasks] = useState([]);

  // useEffect(() => {
  //   fetchTasks();
  // }, []);

  // const fetchTasks = async () => {
  //   const res = await axios.get(API_URL);
  //   setTasks(res.data);
  // };

  // Define Column Definitions
  const columnDefs = useMemo(
    () => [
      {
        field: 'name',
        headerName: 'Task Name',
        flex: 2,
        filter: true,
        editable: true,
      },
      {
        field: 'completed',
        headerName: 'Status',
        flex: 1,
        // Custom cell renderer to show text instead of just true/false
        valueFormatter: (params) => (params.value ? '✅ Done' : '⭕ Pending'),
        cellClassRules: {
          'status-done': (params) => params.value === true,
          'status-pending': (params) => params.value === false,
        },
      },
      {
        headerName: 'Actions',
        cellRenderer: (params) => (
          <button
            className="delete-btn-sm"
            onClick={() => deleteTask(params.data._id)}
          >
            Delete
          </button>
        ),
      },
    ],
    [],
  );

  const deleteTask = async (id) => {
    await axios.delete(`${API_URL}/${id}`);
    fetchTasks();
  };

  const onGridReady = (params) => {
    const dataSource = {
      // AG Grid calls this whenever it needs more rows
      getRows: async (params) => {
        try {
          // params.startRow and params.endRow tell us what the user is looking at
          const limit = params.endRow - params.startRow;
          const page = params.startRow / limit + 1;

          const res = await axios.get(`${API_URL}?page=${page}&limit=${limit}`);

          // Inform the grid of the new rows and the total count
          params.successCallback(res.data.tasks, res.data.total);
        } catch (error) {
          params.failCallback();
        }
      },
    };

    params.api.setGridOption('datasource', dataSource);
  };

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      <h1>Task Management (AG Grid)</h1>

      {/* The AG Grid Wrapper */}
      <div
        className="ag-theme-quartz-dark"
        style={{ height: 500, width: '100%' }}
      >
        <AgGridReact
          // rowData={tasks}
          // columnDefs={columnDefs}
          // pagination={true}
          // paginationPageSize={20}
          // animateRows={true}
          columnDefs={columnDefs}
          rowModelType={'infinite'} // The magic setting
          cacheBlockSize={100} // Fetch 100 rows at a time
          onGridReady={onGridReady}
        />
      </div>
    </div>
  );
}

export default App;
