
export const getResourceType = (b) => (b?.resourceType || b?.type || "-");

export const getStatus = (b) => (b?.status || "-");

export const getRouteOrLocation = (b) => {
    const type = (getResourceType(b) || "").toUpperCase();
    const origin = b?.origin || b?.from || "";
    const destination = b?.destination || b?.to || "";
    const hotel = b?.hotel || b?.location || b?.city || "";
    if (type === "FLIGHT") {
        if (origin || destination) return [origin, destination].filter(Boolean).join(" → ");
    }
    if (type === "CAR" || type === "TRAIN") {
        if (origin || destination) return [origin, destination].filter(Boolean).join(" → ");
    }
    return hotel || "-";
};