import { Suspense, useState } from "react"
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Loader, Trash2 } from "lucide-react"
import { Link, useRouter } from "@tanstack/react-router"
import { useForm } from "@tanstack/react-form"
import { Button } from "../ui/button"
import Title from "../title"
import type { InstrumentoType } from "../../../db/instrumentos/schema"
import { useDeleteInstrumento } from "../../../queries/instrumentos/use-delete-instrumento"
import { instrumentoIdValidator } from "../../../db/instrumentos/instrumento-validator"
import Loading from "../loading"
import { useSuspenseQuery } from "@tanstack/react-query"
import { getReportesByInstrumentoQueryOptions } from "../../../queries/reportes/iluminacion/reportes-query"

export default function DeleteInstrumento({
	instrumento,
	setIsMenuOpen,
}: {
	instrumento: InstrumentoType
	setIsMenuOpen?: (open: boolean) => void
}) {
	const [open, setOpen] = useState(false)

	return (
		<AlertDialog open={open} onOpenChange={setOpen}>
			<AlertDialogTrigger asChild className="hover:bg-accent">
				<div className="w-full flex items-center gap-2 justify-center p-4">
					<Trash2 size={14} className="text-destructive-foreground" />
					Borrar
				</div>
			</AlertDialogTrigger>
			<AlertDialogContent className="p-8 sm:p-20 sm:py-15 2xl:py-20 bg-accent/80 backdrop-blur-xl w-full sm:w-1/2 min-h-[50dvh]">
				<AlertDialogTitle>
					<Title text="Eliminar Instrumento" />
				</AlertDialogTitle>
				<AlertDialogDescription asChild>
					<div className="text-center w-full">
						<Suspense
							fallback={
								<div className="w-full flex items-center justify-center">
									<Loading
										text="verificando informes asociados..."
										className="scale-50 justify-start  max-h-[70svh] "
									/>
								</div>
							}
						>
							<DeleteInstrumentoForm
								instrumento={instrumento}
								setOpen={setOpen}
								setIsMenuOpen={setIsMenuOpen}
							/>
						</Suspense>
					</div>
				</AlertDialogDescription>
			</AlertDialogContent>
		</AlertDialog>
	)
}

function DeleteInstrumentoForm({
	instrumento,
	setOpen,
	setIsMenuOpen,
}: {
	instrumento: InstrumentoType
	setOpen: (open: boolean) => void
	setIsMenuOpen?: (open: boolean) => void
}) {
	const {
		mutateAsync: deleteInstrumentoMutation,
		error,
		isPending,
	} = useDeleteInstrumento(instrumento.id)

	const { data: reportes } = useSuspenseQuery(
		getReportesByInstrumentoQueryOptions({ instrumentoId: instrumento.id })
	)

	const router = useRouter()
	const form = useForm({
		defaultValues: {
			id: instrumento.id,
		},
		validators: {
			onSubmit: instrumentoIdValidator,
		},
		onSubmit: async ({ value }) => {
			const result = await deleteInstrumentoMutation({ data: { id: value.id } })

			if (!result) {
				console.error("Error al eliminar el instrumento", error)
			}
			if (setIsMenuOpen) setIsMenuOpen(false)
			console.log("Instrumento eliminado exitosamente")
			router.invalidate()
		},
	})

	return (
		<form
			id="create-form"
			className="flex flex-col items-center justify-center gap-6 h-[70svh]"
			onSubmit={e => {
				e.preventDefault()
				form.handleSubmit()
			}}
		>
			<p className="text-center sm:text-lg 2xl:text-2xl font-semibold">
				¿Estás seguro de borrar {instrumento.nombre.toUpperCase()} -{" "}
				{instrumento.marca.toUpperCase()} - {instrumento.modelo.toUpperCase()}?
			</p>

			{reportes.length === 0 ? (
				<p className="text-center opacity-50 sm:text-sm 2xl:text-base text-pretty w-11/12 mb-8">
					Esta acción no se puede deshacer. Esto eliminará permanentemente el
					dato de nuestros servidores.
				</p>
			) : (
				<div className="flex flex-col justify-center items-center gap-4 mb-8">
					<span className="text-center opacity-50 sm:text-sm 2xl:text-base text-pretty w-11/12">
						El instrumento posee los siguientes informes asociados. No puede
						eliminarlo hasta haber eliminado sus respectivos informes primero.
					</span>
					<div className="text-center max-h-70 overflow-y-auto w-full">
						{reportes.map(reporte => (
							<Link
								key={reporte.id}
								to="/iluminacion/reportes/$id/general"
								params={{ id: reporte.id }}
								className="flex flex-col justify-center items-center border-t last:border-b border-foreground/10  p-1 w-full gap-0"
							>
								<span>{reporte.title.toUpperCase()}</span>
								<span className="text-[10px] text-foreground/50">
									{reporte.finishedAt?.toLocaleDateString("it-IT")}
								</span>
							</Link>
						))}
					</div>
				</div>
			)}

			<div className="flex justify-center items-center gap-2 w-full">
				<Button
					variant={"outline"}
					type="button"
					onClick={() => {
						setOpen(false)
						if (setIsMenuOpen) setIsMenuOpen(false)
					}}
					className="flex-1"
				>
					Cancelar
				</Button>
				<Button
					type="submit"
					disabled={isPending || reportes.length > 0}
					className="flex-1"
				>
					{isPending ? (
						<div className="flex gap-2 items-center justify-center">
							Eliminando... <Loader className="animate-spin size-4"></Loader>
						</div>
					) : reportes.length > 0 ? (
						"Imposible"
					) : (
						"Eliminar"
					)}
				</Button>
			</div>
			{error && (
				<p className="text-red-500 text-xs">Error al eliminar la empresa</p>
			)}
		</form>
	)
}
