import { useRouteError, isRouteErrorResponse, useNavigate } from 'react-router';
import { BodyText, Subtitle, TextSm} from '@/components/ui/typography'
import Header from '@/components/layout/header';
import { Buttons } from '@/components/ui/buttons';
import { ArrowLeftCircle } from 'lucide-react';

export default function ErrorPage() {
  const navigate = useNavigate()
  const error = useRouteError();

  function handleBack() {
    navigate('/home')
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="max-w-7xl h-screen mx-auto px-6 py-10 flex justify-center items-center -mt-18">
        <div className="max-w-2xl flex flex-col justify-center items-center gap-4 p-12 border-2 border-brand rounded-lg shadow-lg">
          <Subtitle>Ops! Algo deu errado.</Subtitle>
          {isRouteErrorResponse(error) ? (
            // Typescript errors status and statusText
            <>
              <BodyText>{error.status}</BodyText>
              <BodyText>{error.statusText}</BodyText>
              {error.data?.message && <TextSm>{error.data.message}</TextSm>}
            </>
          ) : error instanceof Error ? (
            // standard javascript errors
            <BodyText>{error.message}</BodyText>
          ) : (
            <BodyText>Erro desconhecido</BodyText>
          )}
          <Buttons className='w-auto px-3 h-10 gap-x-1' size="sm" onClick={handleBack}>
            <ArrowLeftCircle size={20} />
            Voltar às atividades
          </Buttons>
        </div>
      </main>
    </div>
  )
}
