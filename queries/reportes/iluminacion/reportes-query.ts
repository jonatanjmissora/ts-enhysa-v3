import { queryOptions, useQueryClient } from "@tanstack/react-query"
import {
	getReportesByEmpresaServer,
	getReportesByInstrumentoServer,
	getReportesServer,
} from "../../../server/reportes/iluminacion/get-reportes-server"
import { getReporteNuevoServer } from "../../../server/reportes/iluminacion/get-reporte-nuevo-server"
import { getReporteServer } from "../../../server/reportes/iluminacion/get-reporte-server"
import type { ReporteIluminacionType } from "../../../db/reportes/iluminacion/schema"

export const reportesQueryOptions = queryOptions({
	queryKey: ["reportes-iluminacion"],
	queryFn: () => getReportesServer(),
	// refetchInterval: 60 * 1000, // refrescar cada 60 segundos
})

export const reporteNuevoQueryOptions = () => {
	const queryClient = useQueryClient()
	return queryOptions({
		queryKey: ["reporte-iluminacion-nuevo"],
		queryFn: () => getReporteNuevoServer(),
		initialData: () => {
			const reportes = queryClient.getQueryData<ReporteIluminacionType[]>([
				"reportes-iluminacion",
			])
			return reportes?.find(item => !item.finishedAt)
		},
	})
}

export const reporteQueryOptions = ({ id }: { id: string }) => {
	return queryOptions({
		queryKey: ["reporte-iluminacion", id],
		queryFn: () => getReporteServer({ data: { id } }),
	})
}

export const getReportesByEmpresaQueryOptions = ({
	empresaId,
}: {
	empresaId: string
}) => {
	return queryOptions({
		queryKey: ["reportes-iluminacion-by-empresa", empresaId],
		queryFn: () => getReportesByEmpresaServer({ data: { empresaId } }),
	})
}

export const getReportesByInstrumentoQueryOptions = ({
	instrumentoId,
}: {
	instrumentoId: string
}) => {
	return queryOptions({
		queryKey: ["reportes-iluminacion-by-instrumento", instrumentoId],
		queryFn: () => getReportesByInstrumentoServer({ data: { instrumentoId } }),
	})
}
