import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { settingsApi } from "../services/settingsApi";

const SettingsContext = createContext();

const SETTINGS_CACHE_KEY = "salesmind_settings_cache";

const defaultSettings = {
    theme: "system",
    default_task_view: "list",
    ai_enabled: true,
    ai_provider: "auto",
    currency: "USD",
    visible_kpis: [
        "totalCustomers",
        "totalPipelineValue",
        "monthlyRevenue",
        "revenueThisQuarter",
        "avgDealValue",
        "wonRevenue",
        "lostRevenue",
        "revenueGrowth",
        "activeCustomers",
        "newCustomersThisMonth",
        "returningCustomers",
        "customersContactedThisWeek",
        "customersWithoutActivity30",
        "leadConversionRate",
        "winRate",
        "lossRate",
        "dealsWon",
        "dealsLost",
        "avgSalesCycle",
        "qualifiedLeads",
        "proposalConversionRate",
        "openTasks",
        "completedTasks",
        "overdueTasks",
        "tasksDueToday",
        "tasksDueThisWeek",
        "completionRate",
        "avgTaskCompletionTime",
        "pipelineNew",
        "pipelineContacted",
        "pipelineQualified",
        "pipelineProposal",
        "pipelineNegotiation",
        "pipelineWon",
        "pipelineLost",
        "aiEmailsGenerated",
        "aiSummariesCreated",
        "avgLeadScore",
        "hotLeads",
        "coldLeads",
        "leadsAnalyzedByAI",
        "followupsDueToday",
        "followupsMissed",
        "customersWithoutFollowup",
        "longestIdleLead",
    ],
    visible_charts: [
        "revenueTrend",
        "pipelineFunnel",
        "customerGrowth",
        "aiLeadDistribution",
        "recentActivity",
        "upcomingTasks",
        "activityHeatmap",
        "customerDistribution",
        "revenueByStage",
        "taskCompletion",
        "leadSources",
        "conversionFunnel",
        "taskStatusDistribution",
        "revenueBySource",
        "wonLostTrend",
        "revenueByIndustry",
        "revenueByPriority",
        "revenueForecast",
        "stageConversion",
    ],
};

function getCachedSettings() {
    try {
        const cached = localStorage.getItem(SETTINGS_CACHE_KEY);
        return cached ? JSON.parse(cached) : null;
    } catch {
        return null;
    }
}

function setCachedSettings(settings) {
    try {
        localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(settings));
    } catch {
        // Ignore quota errors
    }
}

export function SettingsProvider({ children }) {
    const [settings, setSettings] = useState(() => getCachedSettings() || defaultSettings);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = useCallback(async () => {
        try {
            const response = await settingsApi.getSettings();
            setSettings(response.data);
            setCachedSettings(response.data);
        } catch (error) {
            console.error("Failed to load settings:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const updateSettings = useCallback(async (newSettings) => {
        try {
            const response = await settingsApi.updateSettings(newSettings);
            setSettings(response.data);
            setCachedSettings(response.data);
            return response.data;
        } catch (error) {
            console.error("Failed to update settings:", error);
            throw error;
        }
    }, []);

    const value = {
        settings,
        loading,
        updateSettings,
        refreshSettings: loadSettings,
    };

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (!context) throw new Error("useSettings must be used within SettingsProvider");
    return context;
}
