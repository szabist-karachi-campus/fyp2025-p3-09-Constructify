export const getFromLocalStorage = (key) => {
    return localStorage.getItem(key);
}

export const setToLocalStorage = (key, value) => {
    localStorage.setItem(key, value);
}

export const removeFromLocalStorage = (key) => {
    localStorage.removeItem(key);
}

export const saveObjectToLocalStorage = (object) => {
    for (const key in object) {
        if (Object.hasOwn(object, key)) {
            setToLocalStorage(key, JSON.stringify(object[key]).replace(/"/g, ''));
        }
    }
}