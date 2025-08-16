const ListTableHeader = (props) => {
    const {columns} = props;
    return (
        <thead>
            <tr className="bg-teal-900 text-white text-base h-12">
                {columns.map(column => 
                    <th className={`p-3 ${column.class}`} key={column.key}>{column.label}</th>
                )}
            </tr>
        </thead>
    )
}

export default ListTableHeader