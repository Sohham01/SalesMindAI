import {
    Box,
    Card,
    CardContent,
    Grid,
    Typography
} from "@mui/material";

import PeopleIcon from "@mui/icons-material/People";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import PublicIcon from "@mui/icons-material/Public";
import StorageIcon from "@mui/icons-material/Storage";

function KPISection({ customers }) {

    const totalCustomers = customers.length;

    const uniqueCities = new Set(
        customers.map(c => c.city)
    ).size;

    const averagePerCity =
        uniqueCities === 0
            ? 0
            : (totalCustomers / uniqueCities).toFixed(1);

    return (

        <Grid
            container
            spacing={3}
            sx={{ mb: 4 }}
        >

            {/* Total Customers */}
            <Grid size={{ xs: 12, md: 3 }}>
                <Card
                sx={{
                    height: "100%"
                }}>
                    <CardContent
                    sx={{
                        minHeight: 140
                    }}>
                        <Typography variant="h6">
                            Total Customers
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography variant="h3">
                                {totalCustomers}
                            </Typography>

                            <PeopleIcon
                                sx={{
                                    fontSize: 50,
                                    color: "primary.main",
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>
            </Grid>

            {/* Cities */}
            <Grid size={{ xs: 12, md: 3 }}>
                <Card
                sx={{
                    height: "100%"
                }}>
                    <CardContent
                    sx={{
                        minHeight: 140
                    }}>
                        <Typography variant="h6">
                            Cities
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography variant="h3">
                                {uniqueCities}
                            </Typography>

                            <LocationCityIcon
                                sx={{
                                    fontSize: 50,
                                    color: "primary.main",
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>
            </Grid>

            {/* Average */}
            <Grid size={{ xs: 12, md: 3 }}>
                <Card>
                    <CardContent
                    sx={{
                        minHeight: 140
                    }}>
                        <Typography variant="h6">
                            Avg / City
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography variant="h3">
                                {averagePerCity}
                            </Typography>

                            <PublicIcon
                                sx={{
                                    fontSize: 50,
                                    color: "primary.main",
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>
            </Grid>

            {/* Database */}
            <Grid size={{ xs: 12, md: 3 }}>
                <Card
                sx={{
                    height: "100%"
                }}>
                    <CardContent
                    sx={{
                        minHeight: 140
                    }}>
                        <Typography variant="h6">
                            Database
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography variant="h5">
                                Online
                            </Typography>

                            <StorageIcon
                                sx={{
                                    fontSize: 50,
                                    color: "primary.main",
                                }}
                            />
                        </Box>
                    </CardContent>
                </Card>
            </Grid>

        </Grid>
    );
}

export default KPISection;