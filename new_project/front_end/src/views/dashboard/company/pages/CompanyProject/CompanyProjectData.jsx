export const columns = [
    {
        key: 'sno',
        label: '#',
    },
    {
        key: 'name',
        label: 'Name'
    },
    {
        key: 'address',
        label: 'Address'
    },
    {
        key: 'type',
        label: 'Type'
    },
    {
        key: 'startEndDate',
        label: 'Start/End Date'
    },
    {
        key: 'created_at',
        label: 'Created At'
    },
    {
        key: 'actions',
        label: 'Actions',
        class: 'text-left'
    }
];

export const filters = [
    {
        key: "",
        label: "All",
        isActive: true,
    },
    {
        key: "not_started",
        label: "Not Started",
        isActive: false,
    },
    {
        key: "in_progress",
        label: "In Progress",
        isActive: false,
    },
    {
        key: "completed",
        label: "Completed",
        isActive: false,
    }
]
