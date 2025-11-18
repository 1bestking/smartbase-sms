
import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { CreditCardIcon } from '../icons/CreditCardIcon';
import { CheckCircleIcon } from '../icons/CheckCircleIcon';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, amount }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    // Reset state when modal is reopened
    if (isOpen) {
      setIsProcessing(false);
      setIsSuccess(false);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
        setIsProcessing(false);
        setIsSuccess(true);
    }, 2000);
  };
  
  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Make a Payment">
        {isSuccess ? (
            <div className="text-center p-8 flex flex-col items-center">
                <CheckCircleIcon className="w-16 h-16 text-success mb-4" />
                <h3 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Payment Successful!</h3>
                <p className="text-neutral-500 dark:text-neutral-400 mt-2">Your payment of ${amount.toFixed(2)} has been processed.</p>
                <Button onClick={handleClose} className="mt-6">Close</Button>
            </div>
        ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-4 bg-primary-50 dark:bg-primary-900/50 rounded-lg text-center">
                    <p className="text-sm text-primary-700 dark:text-primary-300">Amount to Pay</p>
                    <p className="text-3xl font-bold text-primary-800 dark:text-primary-200">${amount.toFixed(2)}</p>
                </div>
                <Input label="Name on Card" id="cardName" required />
                <Input label="Card Number" id="cardNumber" placeholder="•••• •••• •••• ••••" required />
                <div className="grid grid-cols-3 gap-4">
                    <Input label="Expiry (MM/YY)" id="expiry" placeholder="MM/YY" className="col-span-2" required />
                    <Input label="CVC" id="cvc" placeholder="•••" required />
                </div>
                <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={isProcessing}>
                        {isProcessing ? 'Processing...' : `Pay $${amount.toFixed(2)}`}
                    </Button>
                </div>
            </form>
        )}
    </Modal>
  );
};

export default PaymentModal;
