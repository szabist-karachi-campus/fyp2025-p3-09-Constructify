const ListHeader = ({name}) => {
    return (
        <h1 className="text-2xl bg-white font-semibold text-teal-700 mb-6 text-left shadow-lg p-4 rounded-xl border-l-4 border-teal-600">
            {name || 'List'}
        </h1>
    )
}

export default ListHeader;