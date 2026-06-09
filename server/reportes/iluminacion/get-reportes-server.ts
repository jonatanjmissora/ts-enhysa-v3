import { protectedServerFn } from "@/lib/protected-server-fn"
import { createServerFn } from "@tanstack/react-start"
import { getRequest } from "@tanstack/react-start/server"
import {
	getReportesByEmpresaDB,
	getReportesByInstrumentoDB,
	getReportesDB,
} from "../../../db/reportes/iluminacion/get-reportes-db"

export const getReportesServer = createServerFn().handler(async () => {
	const request = getRequest()
	const session = await protectedServerFn(request)

	return await getReportesDB(session.user.id)
})

export const getReportesByEmpresaServer = createServerFn()
	.inputValidator((data: { empresaId: string }) => data)
	.handler(async ({ data }) => {
		const request = getRequest()
		const session = await protectedServerFn(request)

		return await getReportesByEmpresaDB(data.empresaId, session.user.id)
	})

export const getReportesByInstrumentoServer = createServerFn()
	.inputValidator((data: { instrumentoId: string }) => data)
	.handler(async ({ data }) => {
		const request = getRequest()
		const session = await protectedServerFn(request)

		return await getReportesByInstrumentoDB(data.instrumentoId, session.user.id)
	})
