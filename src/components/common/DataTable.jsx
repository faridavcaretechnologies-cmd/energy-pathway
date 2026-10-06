const DataTable = ({ columns, rows, footer }) => (
  <div className="table_wrapper">
    <table className="data_table">
      <thead>
        <tr>
          {columns.map((column) => <th key={column.key}>{column.label}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index} className="hover:bg-[#F7F9F7]">
            {columns.map((column) => <td key={column.key} className={column.className ? column.className(row) : ""}>{column.render ? column.render(row) : row[column.key]}</td>)}
          </tr>
        ))}
      </tbody>
      {footer && (
        <tfoot>
          <tr>
            {columns.map((column) => <td key={column.key}>{footer[column.key]}</td>)}
          </tr>
        </tfoot>
      )}
    </table>
  </div>
);
export default DataTable;
