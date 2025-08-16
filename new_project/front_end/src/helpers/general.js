export const formatText = (text) => {
    return text.split(/_|\s+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
};
