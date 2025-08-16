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

export const columns = [
    {
        key: 'sno',
        label: '#',
    },
    {
        key: 'project',
        label: 'Project'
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
        key: 'dates',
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
    },
]