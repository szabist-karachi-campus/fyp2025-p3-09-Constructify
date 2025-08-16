const ListNoRecords = (props) => {
    const { recordAs } = props;
    return (
        <tr>
            <td colSpan="5" className="text-center p-4 text-gray-500 italic">
                No {recordAs || 'records'} found
            </td>
        </tr>
    )
}

export default ListNoRecords;