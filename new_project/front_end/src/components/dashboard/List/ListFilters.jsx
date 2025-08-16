import Button from "../../../components/general/Button";

const ListFilters = (props) => {
    const {filters, search = null, setSearch, btnLabel = null,    btnRoute = null,
 activeFilter, setActiveFilter} = props
    return (
        <div className="flex items-center gap-4 mb-4 justify-between">
            {filters?.length && filters?.map((status) => (
                <button
                key={status.key}
                onClick={() => setActiveFilter(status.key)}
                className={`px-6 py-2 rounded-lg font-semibold shadow-md transition-all ${
                    activeFilter === status.key ? "bg-teal-700 text-white scale-105" : "bg-gray-300 text-gray-700 hover:bg-gray-400"
                }`}
                >
                {status.label}
                </button>
            ))}
            <div className="ml-auto flex items-center gap-4">
                {search !== null && 
                    <div className="border-b-2 border-teal-800 max-h-min">
                        <input 
                            className="focus:outline-none"
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search..."    
                        />
                    </div>
                }       
                {btnLabel !== null && 
                    <Button text={btnLabel} to={btnRoute} />
                }
            </div>
        </div>
    )
}

export default ListFilters;