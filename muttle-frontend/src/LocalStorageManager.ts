import localforage from "localforage";

export class LocalStorage {
    async writeStorage(key: string, value: any): Promise<any> {
        try {
            localforage.setItem(key, value)
        } catch (e: any) {
            throw e
        }
    }

    async updateOrWriteStorage(key: string, newItemKey: any, newValue: any): Promise<any> {
        try {
            const existingItem = await this.readStorage(key);
            if (existingItem) {
                const updatedItem = {...existingItem}
                updatedItem[newItemKey] = newValue
                localforage.setItem(key, updatedItem)
            } else {
                this.writeStorage(key, newValue)
            }
        } catch (e: any) {
            throw e
        }
    }

    async readStorage(key: string | undefined): Promise<any> {
        if (key) {
            return localforage.getItem(key)
        } 
        return null;
    }

    async clear() {
        localforage.clear();
    }
}