import { View, Text, TouchableOpacity, Modal, StyleSheet, Image, ActivityIndicator } from 'react-native'
import React from 'react'
import { LocationMap } from '../../assets/images'

const CustomAlertBox = ({ visible, onClose, title, message, onOkPress, isLoad, isDisable, onCancelPress, showImage }) => {
    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.modalBackground}>
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <View>
                            <Text style={styles.modalTitle}>{title}</Text>
                            <Text style={styles.modalText}>{message}</Text>
                        </View>
                        {
                            showImage
                            &&
                            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                                <Image source={LocationMap} style={{ height: 150, width: '100%' }} resizeMode='contain' />
                            </View>
                        }
                        <View style={styles.buttonContainer}>
                            <TouchableOpacity onPress={onCancelPress} style={styles.cancelButton}>
                                <Text style={styles.buttonText}>Deny</Text>
                            </TouchableOpacity>
                            <TouchableOpacity disabled={isDisable} onPress={onOkPress} style={[styles.okButton, isDisable && { backgroundColor: 'gray' }]}>
                                {
                                    isLoad ?
                                        <ActivityIndicator size={'small'} color={'white'} />
                                        :
                                        <Text style={styles.buttonText}>Allow</Text>
                                }
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    )
}

export default CustomAlertBox

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalBackground: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalView: {
        flex: 1,
        justifyContent: 'space-between',
        rowGap: 30,
        marginVertical: 150,
        marginHorizontal: 15,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 30
    },
    modalTitle: {
        fontSize: 25,
        color: 'black',
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 10,
    },
    modalText: {
        color: 'black',
        fontSize: 16,
        textAlign: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        columnGap: 15,
    },
    okButton: {
        flex: 1,
        backgroundColor: '#27ae60',
        padding: 10,
        borderRadius: 5,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: '#e74c3c',
        padding: 10,
        borderRadius: 5,
    },
    button: {
        padding: 10,
        backgroundColor: '#3498db',
        borderRadius: 5,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16
    },
})