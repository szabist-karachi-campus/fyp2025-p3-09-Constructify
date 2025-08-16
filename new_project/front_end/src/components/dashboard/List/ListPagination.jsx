const ListPagination = (props) => {
    const {records, recordAs, total, page, setPage, itemsPerPage, setItemsPerPage} = props;
    const paginationOptions = [10,20,30];
    
    const totalPages = Math.ceil(total / itemsPerPage);
    const pageNumbers = Array.from({length: totalPages}, (_, i) => i + 1);

    return (
        <div className="flex justify-between items-center my-4">
            <span className="text-gray-700 font-semibold">
            {`Showing ${
                records?.length > 0 ? `${(page - 1) * itemsPerPage + 1} - ${Math.min(page * itemsPerPage, total)} of ${total} ${recordAs}`
                : `No ${recordAs} available`
            }`}
            </span>
            
            <div className="flex gap-2">
                <select
                    value={page}
                    onChange={(e) => setPage(Number(e.target.value))}
                    className="p-2 border rounded-md bg-white shadow-md"
                >
                    {pageNumbers.map(pageNum => 
                        <option key={pageNum} value={pageNum}>Page {pageNum}</option>
                    )}
                </select>
                
                <select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    className="p-2 border rounded-md bg-white shadow-md"
                >
                    {paginationOptions.map(pagination => 
                        <option key={pagination} value={pagination}>{`${pagination} ${recordAs}`}</option>
                    )}
                </select>
            </div>
        </div>
    )
}

export default ListPagination;